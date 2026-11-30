"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, LoaderCircle, LockKeyhole, ShieldCheck } from "lucide-react";
import { ArtworkCrop } from "@/components/artwork-crop";
import { formatPrice, PRODUCT } from "@/lib/product";

type Fields = {
  name: string;
  phone: string;
  email: string;
  location: string;
};

const initialFields: Fields = { name: "", phone: "", email: "", location: "" };

export function CheckoutForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedQuantity = Number(searchParams.get("quantity") || "1");
  const quantity = Number.isInteger(requestedQuantity) && requestedQuantity >= 1 && requestedQuantity <= 10 ? requestedQuantity : 1;
  const total = useMemo(() => PRODUCT.salePrice * quantity, [quantity]);
  const [fields, setFields] = useState<Fields>(initialFields);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field: keyof Fields, value: string) => {
    setFields((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = () => {
    const nextErrors: Partial<Record<keyof Fields, string>> = {};
    if (fields.name.trim().length < 2) nextErrors.name = "Please enter your full name.";
    if (!/^[+0-9][0-9\s()-]{6,19}$/.test(fields.phone.trim())) nextErrors.phone = "Please enter a valid phone number.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) nextErrors.email = "Please enter a valid email address.";
    if (fields.location.trim().length < 5) nextErrors.location = "Please share your exact delivery location.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || !validate()) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const payload = { ...fields, productId: PRODUCT.id, quantity };
      const signature = JSON.stringify(payload);
      let requestId = crypto.randomUUID();
      try {
        const prior = JSON.parse(sessionStorage.getItem("creativeCanvasPendingOrder") || "null");
        if (prior?.signature === signature && typeof prior.requestId === "string") requestId = prior.requestId;
        sessionStorage.setItem("creativeCanvasPendingOrder", JSON.stringify({ signature, requestId }));
      } catch { /* A fresh ID still permits checkout if storage is unavailable. */ }

      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, requestId }),
      });
      const result = (await response.json()) as {
        success?: boolean;
        emailSent?: boolean;
        message?: string;
        order?: { orderId: string; productName: string; quantity: number; totalPrice: number; paymentMethod: string };
      };

      if (!response.ok || !result.success || !result.order) {
        throw new Error(result.message || "We could not submit your order. Please try again.");
      }

      try {
        sessionStorage.setItem("creativeCanvasOrder", JSON.stringify({ ...result.order, emailSent: result.emailSent }));
        sessionStorage.removeItem("creativeCanvasPendingOrder");
      } catch { /* The server has already saved the order. */ }
      router.push(`/thank-you?order=${encodeURIComponent(result.order.orderId)}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "We could not submit your order. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-cream">
      <div className="page-shell py-8 sm:py-12">
        <div className="mb-9 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-ink/62 hover:text-ink">
            <ArrowLeft size={17} /> Back to gallery
          </Link>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-ink/45">
            <LockKeyhole size={15} /> Secure checkout
          </div>
        </div>

        <div className="mb-10 max-w-2xl">
          <p className="eyebrow">One final step</p>
          <h1 className="mt-3 font-display text-5xl leading-tight sm:text-6xl">Complete your order.</h1>
          <p className="mt-4 leading-7 text-ink/60">No payment is needed now. We will call to confirm your painting, delivery fee, and arrival details.</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:items-start">
          <form className="rounded-[2rem] border border-ink/8 bg-paper p-6 shadow-soft sm:p-9" onSubmit={handleSubmit} noValidate>
            <div className="mb-7 flex items-center gap-3 border-b border-ink/10 pb-6">
              <span className="grid size-9 place-items-center rounded-full bg-terracotta text-sm font-bold text-white">1</span>
              <div>
                <h2 className="font-display text-2xl font-semibold">Delivery details</h2>
                <p className="text-sm text-ink/50">Please enter the details we should use to contact you.</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id="name"
                label="Full Name"
                value={fields.name}
                onChange={(value) => updateField("name", value)}
                error={errors.name}
                autoComplete="name"
                placeholder="Your full name"
              />
              <Field
                id="phone"
                label="Phone Number"
                value={fields.phone}
                onChange={(value) => updateField("phone", value)}
                error={errors.phone}
                autoComplete="tel"
                inputMode="tel"
                placeholder="98XXXXXXXX"
              />
              <div className="sm:col-span-2">
                <Field
                  id="email"
                  label="Email Address"
                  type="email"
                  value={fields.email}
                  onChange={(value) => updateField("email", value)}
                  error={errors.email}
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@example.com"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="field-label" htmlFor="location">Exact Location</label>
                <textarea
                  id="location"
                  className="field-input min-h-28 resize-y"
                  value={fields.location}
                  onChange={(event) => updateField("location", event.target.value)}
                  autoComplete="street-address"
                  placeholder="Kindly share your exact location"
                  aria-invalid={Boolean(errors.location)}
                  aria-describedby={errors.location ? "location-error" : undefined}
                />
                {errors.location && <p id="location-error" className="mt-2 text-sm font-semibold text-red-700">{errors.location}</p>}
              </div>
            </div>

            {submitError && (
              <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800">
                {submitError}
              </div>
            )}

            <button className="primary-button mt-7 w-full" type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <><LoaderCircle className="animate-spin" size={18} /> Submitting Order...</>
              ) : (
                <>Order Now · {formatPrice(total)} <ArrowRight size={17} /></>
              )}
            </button>
            <div className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-ink/50">
              <ShieldCheck size={15} /> Your contact details are used only to process this order.
            </div>
          </form>

          <aside className="overflow-hidden rounded-[2rem] border border-ink/8 bg-paper lg:sticky lg:top-8">
            <ArtworkCrop position="100% 0%" label="Creative Canvas handmade mountain painting" className="aspect-[16/9] w-full" />
            <div className="p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-terracotta">Your order</p>
              <h2 className="mt-3 font-display text-3xl">{PRODUCT.name}</h2>
              <div className="mt-6 divide-y divide-ink/10 border-y border-ink/10 text-sm">
                <SummaryRow label="Quantity" value={String(quantity)} />
                <SummaryRow label="Price per piece" value={formatPrice(PRODUCT.salePrice)} />
                <SummaryRow label="Delivery" value="Confirmed by location" />
                <SummaryRow label="Payment" value="Cash on Delivery" />
              </div>
              <div className="flex items-end justify-between pt-6">
                <div>
                  <p className="text-sm font-bold text-ink/55">Order total</p>
                  <p className="mt-1 text-xs text-ink/42">Delivery excluded</p>
                </div>
                <p className="font-display text-4xl font-semibold">{formatPrice(total)}</p>
              </div>
              <div className="mt-6 rounded-2xl bg-cream p-4 text-sm leading-6 text-ink/60">
                <p className="flex items-center gap-2 font-extrabold text-ink"><CheckCircle2 size={17} className="text-terracotta" /> What happens next?</p>
                <p className="mt-2">Our sales representative will call you to confirm the artwork, order, and delivery details.</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-4 py-4"><span className="text-ink/55">{label}</span><span className="text-right font-bold">{value}</span></div>;
}

type FieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel";
};

function Field({ id, label, value, onChange, error, type = "text", ...props }: FieldProps) {
  return (
    <div>
      <label className="field-label" htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        className="field-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      {error && <p id={`${id}-error`} className="mt-2 text-sm font-semibold text-red-700">{error}</p>}
    </div>
  );
}
