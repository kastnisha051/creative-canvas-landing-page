"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Mail, PhoneCall } from "lucide-react";
import { formatPrice } from "@/lib/product";

type OrderSummary = {
  orderId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  paymentMethod: string;
  emailSent?: boolean;
};

export function ThankYouContent() {
  const searchParams = useSearchParams();
  const [order, setOrder] = useState<OrderSummary | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("creativeCanvasOrder");
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved) as OrderSummary;
      if (parsed.orderId === searchParams.get("order")) setOrder(parsed);
    } catch {
      sessionStorage.removeItem("creativeCanvasOrder");
    }
  }, [searchParams]);

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-cream px-5 py-14">
      <div className="absolute -left-36 -top-40 size-[32rem] rounded-full border border-terracotta/12" />
      <div className="absolute -left-20 -top-24 size-[24rem] rounded-full border border-terracotta/12" />
      <div className="relative w-full max-w-2xl overflow-hidden rounded-[2.5rem] border border-ink/10 bg-paper shadow-soft">
        <div className="bg-ink px-7 py-12 text-center text-white sm:px-12">
          <div className="mx-auto grid size-16 place-items-center rounded-full bg-[#f2c270] text-ink shadow-lg shadow-black/20">
            <Check size={32} strokeWidth={2.4} />
          </div>
          <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-white/55">Order received</p>
          <h1 className="mt-3 font-display text-5xl leading-tight sm:text-6xl">Thank you for your order!</h1>
          <p className="mx-auto mt-4 max-w-lg leading-7 text-white/65">Your Creative Canvas order has been received successfully.</p>
        </div>
        <div className="p-7 sm:p-10">
          {order ? (
            <div className="divide-y divide-ink/10 rounded-2xl border border-ink/10 px-5">
              <Detail label="Order ID" value={order.orderId} />
              <Detail label="Product ordered" value={order.productName} />
              <Detail label="Quantity" value={String(order.quantity)} />
              <Detail label="Total price" value={formatPrice(order.totalPrice)} />
              <Detail label="Payment method" value={order.paymentMethod} />
            </div>
          ) : (
            <div className="rounded-2xl bg-cream px-5 py-4 text-center text-sm leading-6 text-ink/60">
              Keep your order reference for your records. Contact us if you need help with your order.
            </div>
          )}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-cream p-5">
              <PhoneCall size={20} className="text-terracotta" />
              <p className="mt-3 font-bold">We’ll call you soon</p>
              <p className="mt-1 text-sm leading-6 text-ink/55">Our sales representative will call you soon to confirm your order.</p>
            </div>
            <div className="rounded-2xl bg-cream p-5">
              <Mail size={20} className="text-terracotta" />
              <p className="mt-3 font-bold">Check your inbox</p>
              <p className="mt-1 text-sm leading-6 text-ink/55">{order?.emailSent ? "Your confirmation email has been sent. Please also check your spam folder." : "Your order is saved. If your confirmation email does not arrive, contact us with your order reference."}</p>
            </div>
          </div>
          <Link href="/" className="secondary-button mt-7 w-full"><ArrowLeft size={17} /> Back to Home</Link>
        </div>
      </div>
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return <div className="flex items-start justify-between gap-5 py-4 text-sm"><span className="text-ink/50">{label}</span><span className="text-right font-extrabold">{value}</span></div>;
}
