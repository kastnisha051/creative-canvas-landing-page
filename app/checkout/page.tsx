import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout-form";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center bg-cream text-sm font-bold text-ink/55">Preparing your checkout…</div>}>
      <CheckoutForm />
    </Suspense>
  );
}
