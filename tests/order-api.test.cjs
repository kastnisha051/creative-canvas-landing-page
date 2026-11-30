const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { NextRequest } = require('next/server');

function load(file, mocks) {
  const source = ts.transpileModule(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true } }).outputText;
  const mod = { exports: {} };
  const localRequire = name => {
    if (mocks[name]) return mocks[name];
    if (name.startsWith('@/')) return load(name.slice(2) + '.ts', mocks);
    return require(name);
  };
  new Function('require', 'module', 'exports', source)(localRequire, mod, mod.exports);
  return mod.exports;
}
function setup({ emailFailure = false, configFailure = false } = {}) {
  const saved = new Map();
  let writes = 0;
  let deliveries = 0;
  const mocks = {
    '@/lib/order-config': { checkOrderConfig() { if (configFailure) throw Error('missing secret'); } },
    '@/lib/google-sheets': {
      async findOrder(id) { return saved.get(id) || null; },
      async appendOrderToSheet(order) { writes++; saved.set(order.orderId, { order, row: writes + 1, business: false, customer: false }); return writes + 1; },
      async updateEmailStatus(row, status) { for (const item of saved.values()) if (item.row === row) Object.assign(item, status); },
    },
    '@/lib/email': { async sendOrderEmails() { deliveries++; return { business: !emailFailure, customer: !emailFailure }; } },
  };
  const { POST } = load('app/api/order/route.ts', mocks);
  const payload = { name: 'Test Customer', phone: '+9779800000000', email: 'test@example.com', location: 'Test delivery address', productId: 'creative-canvas-handmade-painting', quantity: 2, requestId: 'd0a45712-786a-4be7-bf3b-7041dabc9242' };
  const request = (body = payload, origin = 'https://shop.example') => POST(new NextRequest('https://shop.example/api/order', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(body) }));
  return { request, payload, saved, counts: () => ({ writes, deliveries }) };
}
test('valid order uses trusted product price, saves and sends both emails', async () => {
  const s = setup(); const res = await s.request({ ...s.payload, totalPrice: 1 });
  assert.equal(res.status, 200); const data = await res.json();
  assert.equal(data.order.totalPrice, 38000); assert.equal(data.emailSent, true);
  assert.deepEqual(s.counts(), { writes: 1, deliveries: 1 });
});
test('retry reuses saved order instead of appending another row', async () => {
  const s = setup(); await s.request(); await s.request();
  assert.equal(s.counts().writes, 1);
});
test('email failure keeps saved order successful and reports confirmation pending', async () => {
  const s = setup({ emailFailure: true }); const data = await (await s.request()).json();
  assert.equal(data.success, true); assert.equal(data.emailSent, false); assert.equal(s.counts().writes, 1);
});
test('rejects invalid input, unknown products and cross-origin requests before writing', async () => {
  const s = setup();
  assert.equal((await s.request({ ...s.payload, quantity: 99 })).status, 400);
  assert.equal((await s.request({ ...s.payload, productId: 'fake' })).status, 400);
  assert.equal((await s.request(s.payload, 'https://other.example')).status, 403);
  assert.equal(s.counts().writes, 0);
});
test('reusing an order ID for different details returns conflict', async () => {
  const s = setup(); await s.request();
  assert.equal((await s.request({ ...s.payload, quantity: 3 })).status, 409);
  assert.equal(s.counts().writes, 1);
});
test('missing configuration does not save or claim success', async () => {
  const s = setup({ configFailure: true });
  assert.equal((await s.request()).status, 503); assert.equal(s.counts().writes, 0);
});
test('sheet setup styles the order table and writes customer input as RAW text', async () => {
  const old = { ...process.env };
  Object.assign(process.env, { GOOGLE_SHEET_ID: 'test-sheet', GOOGLE_SERVICE_ACCOUNT_EMAIL: 'test@example.com', GOOGLE_PRIVATE_KEY: 'test-key', GOOGLE_SHEET_TAB_NAME: 'Website Orders' });
  const batches = []; const appends = [];
  const sheets = { spreadsheets: {
    async get() { return { data: { sheets: [{ properties: { title: 'Website Orders', sheetId: 1 } }] } }; },
    async batchUpdate(body) { batches.push(body); },
    values: {
      async get() { return { data: {} }; }, async update() {},
      async append(body) { appends.push(body); return { data: { updates: { updatedRange: "'Website Orders'!A2:O2" } } }; },
    },
  } };
  try {
    const module = load('lib/google-sheets.ts', { googleapis: { google: { auth: { GoogleAuth: class {} }, sheets() { return sheets; } } } });
    await module.appendOrderToSheet({ orderId: 'test', name: '=IMPORTXML("bad")', phone: '+9779800000000', email: 'test@example.com', location: 'Test', productName: 'Painting', quantity: 1, pricePerPiece: 19000, totalPrice: 19000, paymentMethod: 'Cash On Delivery', orderStatus: 'New Order', notes: '', dateTime: 'Test' });
    assert.equal(appends[0].valueInputOption, 'RAW');
    assert.equal(appends[0].requestBody.values[0][2], '=IMPORTXML("bad")');
    assert.equal(appends[0].requestBody.values[0].length, 15);
    const requests = batches.flatMap(b => b.requestBody.requests);
    assert.ok(requests.some(r => r.setBasicFilter)); assert.ok(requests.some(r => r.addBanding));
    assert.ok(requests.some(r => r.updateSheetProperties?.properties.gridProperties.frozenRowCount === 1));
  } finally { process.env = old; }
});
test('email helper routes business notification and customer confirmation separately', async () => {
  const old = { ...process.env };
  Object.assign(process.env, { SMTP_HOST: 'smtp.example.com', SMTP_PORT: '587', SMTP_USER: 'login', SMTP_PASS: 'test-only', BUSINESS_EMAIL: 'new-business@example.com', EMAIL_FROM: 'orders@example.com' });
  const messages = [];
  try {
    const email = load('lib/email.ts', { nodemailer: { createTransport() { return { async sendMail(message) { messages.push(message); if (message.to === 'customer@example.com') throw Error('simulated delivery failure'); } }; } } });
    const order = { orderId: 'CC-test', name: '<Test>', email: 'customer@example.com', phone: '+9779800000000', location: 'Test address', dateTime: 'Today', productName: 'Painting', quantity: 2, pricePerPiece: 19000, totalPrice: 38000, paymentMethod: 'Cash On Delivery', orderStatus: 'New Order' };
    assert.deepEqual(await email.sendOrderEmails(order), { business: true, customer: false });
    assert.equal(messages[0].to, 'new-business@example.com'); assert.equal(messages[1].to, 'customer@example.com');
    assert.ok(messages[0].html.includes('&lt;Test&gt;')); assert.ok(messages[1].html.includes('CC-test'));
    messages.length = 0;
    await email.sendOrderEmails(order, { business: true, customer: false });
    assert.equal(messages.length, 1); assert.equal(messages[0].to, 'customer@example.com');
  } finally { process.env = old; }
});
