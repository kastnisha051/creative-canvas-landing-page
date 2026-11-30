import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { orderRequestSchema, type OrderRecord } from "@/lib/order-schema";
import { PRODUCT } from "@/lib/product";
import { appendOrderToSheet, findOrder, updateEmailStatus } from "@/lib/google-sheets";
import { sendOrderEmails } from "@/lib/email";
import { checkOrderConfig } from "@/lib/order-config";

export const runtime = "nodejs";
export const maxDuration = 60;
const schema = orderRequestSchema.extend({ requestId: z.string().uuid() });
const pending = new Map<string, Promise<Response>>();
const attempts = new Map<string, { count: number; until: number }>();
const json = (body: object, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return json({ success: false, message: "Please submit from this website." }, 403);
  const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0] || request.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const now = Date.now();
  for (const [key, value] of attempts) if (value.until < now) attempts.delete(key);
  const bucket = attempts.get(ip) || { count: 0, until: now + 60_000 };
  bucket.count++;
  attempts.set(ip, bucket);
  if (bucket.count > 10) return json({ success: false, message: "Too many attempts. Please wait a minute." }, 429);
  if (Number(request.headers.get("content-length") || 0) > 8192) return json({ success: false, message: "Request too large." }, 413);
  let body;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw) > 8192) return json({ success: false, message: "Request too large." }, 413);
    body = JSON.parse(raw);
  } catch { return json({ success: false, message: "Invalid request." }, 400); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return json({ success: false, message: parsed.error.issues[0]?.message || "Check your order details." }, 400);
  if (parsed.data.productId !== PRODUCT.id) return json({ success: false, message: "This painting is not available." }, 400);
  const input = parsed.data;
  const orderId = `CC-${input.requestId}`;
  // Coalesce retries within one server instance. Stored order IDs handle later retries.
  const lockKey = JSON.stringify(input);
  const existing = pending.get(lockKey);
  if (existing) return (await existing).clone();
  const task = (async () => {
    try {
      checkOrderConfig();
      const saved = await findOrder(orderId);
      if (saved && ["name", "phone", "email", "location", "quantity", "productId"].some(key => saved.order[key as keyof OrderRecord] !== input[key as keyof typeof input])) {
        return json({ success: false, message: "Order details changed. Please reload checkout." }, 409);
      }
      const order: OrderRecord = saved?.order || {
        ...input, orderId,
        dateTime: new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kathmandu", dateStyle: "medium", timeStyle: "short" }).format(new Date()),
        productName: PRODUCT.name, pricePerPiece: PRODUCT.salePrice, totalPrice: PRODUCT.salePrice * input.quantity,
        paymentMethod: "Cash On Delivery", orderStatus: "New Order", notes: "",
      };
      const row = saved?.row || await appendOrderToSheet(order);
      let status = { business: saved?.business || false, customer: saved?.customer || false };
      try {
        status = await sendOrderEmails(order, status);
        await updateEmailStatus(row, status);
      } catch {
        // The order is already durable. Never ask the customer to place it again.
        console.error("Order saved; email delivery or status update needs attention", orderId);
      }
      return json({ success: true, emailSent: status.customer, order: {
        orderId, productName: order.productName, quantity: order.quantity, totalPrice: order.totalPrice, paymentMethod: order.paymentMethod,
      } });
    } catch {
      const reference = randomUUID();
      console.error("Order processing failed", reference);
      return json({ success: false, message: `We could not confirm your order. Please retry with the same details. Reference: ${reference}` }, 503);
    }
  })();
  pending.set(lockKey, task);
  try { return (await task).clone(); } finally { pending.delete(lockKey); }
}
