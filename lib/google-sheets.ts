import { google } from "googleapis";
import type { OrderRecord } from "@/lib/order-schema";
import { required } from "@/lib/order-config";

const headers = ["Order ID", "Received (Nepal time)", "Customer", "Phone", "Email", "Delivery address", "Painting", "Quantity", "Unit price (NPR)", "Total (NPR)", "Payment", "Order status", "Notes", "Business email", "Customer email"];
export type SavedOrder = { order: OrderRecord; row: number; business: boolean; customer: boolean };

function client() {
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: required("GOOGLE_SERVICE_ACCOUNT_EMAIL"),
      private_key: required("GOOGLE_PRIVATE_KEY").replace(/\\n/g, "\n"),
    },
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return google.sheets({ version: "v4", auth });
}
const tab = () => `'${(process.env.GOOGLE_SHEET_TAB_NAME?.trim() || "Website Orders").replace(/'/g, "''")}'`;

export async function prepareOrderSheet() {
  const sheets = client();
  const spreadsheetId = required("GOOGLE_SHEET_ID");
  const title = process.env.GOOGLE_SHEET_TAB_NAME?.trim() || "Website Orders";
  let metadata = await sheets.spreadsheets.get({ spreadsheetId, fields: "sheets(properties,bandedRanges,basicFilter)" });
  let sheet = metadata.data.sheets?.find(s => s.properties?.title === title);
  if (!sheet) {
    try {
      await sheets.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests: [{ addSheet: { properties: { title, gridProperties: { columnCount: 15, rowCount: 1000 } } } }] } });
    } catch {
      // Another request may have created the tab concurrently.
    }
    metadata = await sheets.spreadsheets.get({ spreadsheetId, fields: "sheets(properties,bandedRanges,basicFilter)" });
    sheet = metadata.data.sheets?.find(s => s.properties?.title === title);
    if (!sheet) throw new Error("Unable to create order tab");
  }
  const sheetId = sheet.properties!.sheetId!;
  const first = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${tab()}!A1:O1` });
  const existing = first.data.values?.[0];
  if (existing?.length && !existing.every((value, index) => value === headers[index])) {
    throw new Error("Order tab has different headers; choose a new GOOGLE_SHEET_TAB_NAME to preserve existing data");
  }
  if (!existing?.length) {
    await sheets.spreadsheets.values.update({ spreadsheetId, range: `${tab()}!A1:O1`, valueInputOption: "RAW", requestBody: { values: [headers] } });
    const range = { sheetId, startColumnIndex: 0, endColumnIndex: 15 };
    await sheets.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests: [
      { updateSheetProperties: { properties: { sheetId, gridProperties: { frozenRowCount: 1, frozenColumnCount: 1, hideGridlines: true } }, fields: "gridProperties.frozenRowCount,gridProperties.frozenColumnCount,gridProperties.hideGridlines" } },
      { repeatCell: { range, cell: { userEnteredFormat: { textFormat: { fontFamily: "Arial", fontSize: 11, foregroundColor: { red: .11, green: .15, blue: .13 } }, verticalAlignment: "MIDDLE", wrapStrategy: "WRAP" } }, fields: "userEnteredFormat" } },
      { repeatCell: { range: { ...range, startRowIndex: 0, endRowIndex: 1 }, cell: { userEnteredFormat: { backgroundColor: { red: .11, green: .15, blue: .13 }, textFormat: { bold: true, fontSize: 11, foregroundColor: { red: 1, green: 1, blue: 1 } } } }, fields: "userEnteredFormat.backgroundColor,userEnteredFormat.textFormat" } },
      { updateDimensionProperties: { range: { sheetId, dimension: "ROWS", startIndex: 0, endIndex: 1 }, properties: { pixelSize: 48 }, fields: "pixelSize" } },
      { updateDimensionProperties: { range: { sheetId, dimension: "COLUMNS", startIndex: 0, endIndex: 15 }, properties: { pixelSize: 170 }, fields: "pixelSize" } },
      { updateDimensionProperties: { range: { sheetId, dimension: "COLUMNS", startIndex: 5, endIndex: 7 }, properties: { pixelSize: 280 }, fields: "pixelSize" } },
      { repeatCell: { range: { sheetId, startRowIndex: 1, startColumnIndex: 8, endColumnIndex: 10 }, cell: { userEnteredFormat: { numberFormat: { type: "NUMBER", pattern: '"Rs "#,##0.00' } } }, fields: "userEnteredFormat.numberFormat" } },
      ...(!sheet.basicFilter ? [{ setBasicFilter: { filter: { range } } }] : []),
      ...(!sheet.bandedRanges?.length ? [{ addBanding: { bandedRange: { range: { ...range, startRowIndex: 1 }, rowProperties: { firstBandColor: { red: 1, green: .99, blue: .97 }, secondBandColor: { red: .95, green: .93, blue: .89 } } } } }] : []),
    ] } });
  }
  return { sheets, spreadsheetId };
}

export async function findOrder(orderId: string): Promise<SavedOrder | null> {
  const { sheets, spreadsheetId } = await prepareOrderSheet();
  const result = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${tab()}!A2:O` });
  const index = result.data.values?.findIndex(row => row[0] === orderId) ?? -1;
  if (index < 0) return null;
  const r = result.data.values![index];
  return { row: index + 2, business: r[13] === "Sent", customer: r[14] === "Sent", order: {
    orderId: r[0], dateTime: r[1], name: r[2], phone: r[3], email: r[4], location: r[5], productName: r[6], quantity: Number(r[7]), pricePerPiece: Number(r[8]), totalPrice: Number(r[9]), paymentMethod: "Cash On Delivery", orderStatus: "New Order", notes: "", productId: "creative-canvas-handmade-painting",
  } };
}

export async function appendOrderToSheet(order: OrderRecord) {
  const { sheets, spreadsheetId } = await prepareOrderSheet();
  const result = await sheets.spreadsheets.values.append({
    spreadsheetId, range: `${tab()}!A:O`, valueInputOption: "RAW", insertDataOption: "INSERT_ROWS",
    requestBody: { values: [[order.orderId, order.dateTime, order.name, order.phone, order.email, order.location, order.productName, order.quantity, order.pricePerPiece, order.totalPrice, order.paymentMethod, order.orderStatus, order.notes, "Pending", "Pending"]] },
  });
  const row = Number(result.data.updates?.updatedRange?.match(/!A(\d+):/)?.[1]);
  if (!row) throw new Error("Missing saved row number");
  return row;
}

export async function updateEmailStatus(row: number, status: { business: boolean; customer: boolean }) {
  await client().spreadsheets.values.update({ spreadsheetId: required("GOOGLE_SHEET_ID"), range: `${tab()}!N${row}:O${row}`, valueInputOption: "RAW", requestBody: { values: [[status.business ? "Sent" : "Needs retry", status.customer ? "Sent" : "Needs retry"]] } });
}
