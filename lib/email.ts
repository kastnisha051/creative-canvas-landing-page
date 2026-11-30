import nodemailer from "nodemailer";
import type { OrderRecord } from "@/lib/order-schema";
import { formatPrice } from "@/lib/product";

const required = (name: string) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing server environment variable: ${name}`);
  return value;
};

const escapeHtml = (value: string | number) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const row = (label: string, value: string | number, strong = false) => `
  <tr>
    <td style="padding:11px 0;color:#68716d;font-size:14px;border-bottom:1px solid #e9e5dc;">${escapeHtml(label)}</td>
    <td style="padding:11px 0;color:#1d2622;font-size:14px;font-weight:${strong ? "800" : "600"};text-align:right;border-bottom:1px solid #e9e5dc;">${escapeHtml(value)}</td>
  </tr>`;

const shell = (brand: string, eyebrow: string, title: string, content: string) => `<!doctype html>
<html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;background:#f7f2e8;font-family:Arial,Helvetica,sans-serif;color:#1d2622;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f2e8;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#fffdf8;border-radius:24px;overflow:hidden;border:1px solid #e5dfd2;">
        <tr><td style="background:#1d2622;padding:34px 36px;color:#fff;">
          <div style="font-family:Georgia,serif;font-size:23px;letter-spacing:.3px;">${escapeHtml(brand)}</div>
          <div style="margin-top:28px;color:#f2c270;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:2px;">${escapeHtml(eyebrow)}</div>
          <h1 style="margin:8px 0 0;font-family:Georgia,serif;font-size:36px;line-height:1.15;font-weight:500;">${escapeHtml(title)}</h1>
        </td></tr>
        <tr><td style="padding:34px 36px;">${content}</td></tr>
        <tr><td style="padding:20px 36px;background:#f2ede3;color:#68716d;font-size:12px;line-height:18px;text-align:center;">This email was sent by ${escapeHtml(brand)} regarding a Cash on Delivery order.</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

function businessEmail(order: OrderRecord, brand: string) {
  return shell(brand, "New order received", `Order ${order.orderId}`, `
    <div style="display:inline-block;padding:7px 12px;border-radius:999px;background:#f7e6df;color:#913f29;font-size:12px;font-weight:800;">NEW ORDER</div>
    <p style="margin:18px 0 26px;color:#4f5954;font-size:15px;line-height:24px;">A new Cash on Delivery order has been submitted successfully.</p>
    <h2 style="margin:0 0 8px;font-family:Georgia,serif;font-size:22px;">Customer details</h2>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${row("Customer Name", order.name)}${row("Phone Number", order.phone)}${row("Email Address", order.email)}${row("Exact Location", order.location)}
    </table>
    <h2 style="margin:30px 0 8px;font-family:Georgia,serif;font-size:22px;">Product details</h2>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${row("Product Name", order.productName)}${row("Quantity", order.quantity)}${row("Price Per Piece", formatPrice(order.pricePerPiece))}${row("Total Price", formatPrice(order.totalPrice), true)}
    </table>
    <h2 style="margin:30px 0 8px;font-family:Georgia,serif;font-size:22px;">Order details</h2>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      ${row("Order ID", order.orderId)}${row("Date & Time", order.dateTime)}${row("Payment Method", order.paymentMethod)}${row("Order Status", order.orderStatus, true)}
    </table>
    <div style="margin-top:28px;padding:18px 20px;border-left:4px solid #a84f35;background:#f7f2e8;border-radius:0 12px 12px 0;color:#1d2622;font-size:14px;font-weight:800;line-height:21px;">Please call the customer soon to confirm this order.</div>
  `);
}

function customerEmail(order: OrderRecord, brand: string, supportEmail: string) {
  return shell(brand, "Order confirmed", "We’ve received your order", `
    <p style="margin:0;color:#1d2622;font-size:16px;line-height:26px;">Hi <strong>${escapeHtml(order.name)}</strong>,</p>
    <p style="margin:12px 0 26px;color:#4f5954;font-size:15px;line-height:24px;">Thank you for your order. We have received it successfully and saved the details below.</p>
    <div style="padding:18px 20px;background:#f7f2e8;border-radius:16px;">
      <div style="color:#68716d;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:1.5px;">Order reference</div>
      <div style="margin-top:5px;font-family:Georgia,serif;font-size:25px;font-weight:700;">${escapeHtml(order.orderId)}</div>
    </div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;">
      ${row("Product", order.productName)}${row("Quantity", order.quantity)}${row("Total Price", formatPrice(order.totalPrice), true)}${row("Payment Method", order.paymentMethod)}
    </table>
    <div style="margin-top:28px;padding:20px;background:#1d2622;border-radius:16px;color:#fff;font-size:15px;line-height:24px;">Our sales representative will call you soon to confirm your order.</div>
    <p style="margin:26px 0 0;color:#4f5954;font-size:14px;line-height:23px;">If you need help, reply to this email or contact <a href="mailto:${escapeHtml(supportEmail)}" style="color:#a84f35;font-weight:700;">${escapeHtml(supportEmail)}</a>.</p>
    <p style="margin:24px 0 0;color:#1d2622;font-size:14px;line-height:22px;">Thank you,<br><strong>${escapeHtml(brand)}</strong></p>
  `);
}

export async function sendOrderEmails(order: OrderRecord, sent: { business: boolean; customer: boolean } = { business: false, customer: false }) {
  const smtpHost = required("SMTP_HOST");
  const smtpPort = Number(required("SMTP_PORT"));
  const smtpUser = required("SMTP_USER");
  const smtpPass = required("SMTP_PASS");
  const businessEmailAddress = required("BUSINESS_EMAIL");
  const from = required("EMAIL_FROM");
  const brand = process.env.BRAND_NAME?.trim() || "Creative Canvas";

  if (!Number.isInteger(smtpPort) || smtpPort < 1) throw new Error("SMTP_PORT must be a valid port number.");

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: { user: smtpUser, pass: smtpPass },
    connectionTimeout: 10000,
    socketTimeout: 15000,
  });

  const results = await Promise.allSettled([
    sent.business ? Promise.resolve() : transporter.sendMail({
      from,
      to: businessEmailAddress,
      replyTo: order.email,
      subject: `New Product Order Received - ${order.orderId}`,
      html: businessEmail(order, brand),
    }),
    sent.customer ? Promise.resolve() : transporter.sendMail({
      from,
      to: order.email,
      replyTo: businessEmailAddress,
      subject: `Your Order Has Been Received - ${brand}`,
      html: customerEmail(order, brand, businessEmailAddress),
    }),
  ]);
  return { business: results[0].status === "fulfilled", customer: results[1].status === "fulfilled" };
}
