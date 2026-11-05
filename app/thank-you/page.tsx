import { Suspense } from "react";
import { ThankYouContent } from "@/components/thank-you-content";

export default function ThankYouPage() {
  return (
    <Suspense fallback={<div className="grid min-h-screen place-items-center bg-cream text-sm font-bold text-ink/55">Loading your order…</div>}>
      <ThankYouContent />
    </Suspense>
  );
}
