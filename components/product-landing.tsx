"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Gift,
  Heart,
  Minus,
  PackageCheck,
  Palette,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { ArtworkCrop } from "@/components/artwork-crop";
import { formatPrice, PRODUCT, PRODUCT_VIEWS } from "@/lib/product";

const benefits = [
  {
    icon: Palette,
    title: "Original by nature",
    text: "Every handmade piece carries its own artistic details, character, and story.",
  },
  {
    icon: Heart,
    title: "A space that feels yours",
    text: "Bring warmth, personality, and visual depth to homes, offices, and studios.",
  },
  {
    icon: Gift,
    title: "A gift with meaning",
    text: "A memorable choice for weddings, anniversaries, birthdays, and housewarmings.",
  },
  {
    icon: Sparkles,
    title: "Crafted with care",
    text: "Thoughtful composition and handmade artistry turn a blank wall into a focal point.",
  },
  {
    icon: Clock3,
    title: "Made to be enjoyed",
    text: "With simple care, your canvas can remain a beautiful part of your space for years.",
  },
  {
    icon: PackageCheck,
    title: "Easy to order",
    text: "Select your quantity, submit your details, and pay safely when your order arrives.",
  },
];

const testimonials = [
  {
    name: "Priya Sharma",
    quote:
      "I absolutely love my handmade painting from Creative Canvas. It adds beauty and elegance to my living room and is exactly what I wanted.",
  },
  {
    name: "Anisha Thapa",
    quote:
      "The painting is beautiful and full of creativity. It makes my bedroom feel more welcoming and peaceful.",
  },
  {
    name: "Rohan Adhikari",
    quote:
      "I purchased a handmade painting as a gift for my friend. The artwork felt personal and made the occasion even more memorable.",
  },
  {
    name: "Sita Gurung",
    quote:
      "I found a design that perfectly matched my home decoration. Creative Canvas has such a lovely handmade collection.",
  },
  {
    name: "Aayush Karki",
    quote:
      "The painting brings color and personality to my office. I appreciate the creativity and effort behind the artwork.",
  },
];

const faqs = [
  {
    q: "What types of paintings do you sell?",
    a: "We offer handmade abstract art, nature-inspired paintings, floral artwork, and decorative canvas paintings designed for different tastes and interior styles.",
  },
  {
    q: "Are your paintings handmade?",
    a: "Yes. Our paintings are made with creativity, care, and close attention to detail, giving every piece its own artistic character.",
  },
  {
    q: "Can I order a customized painting?",
    a: "Customization may be available. Share your preferred design, colors, and size when our team calls to confirm your order.",
  },
  {
    q: "How can I purchase a painting?",
    a: "Choose your quantity, select an Order button, enter your delivery details, and submit. We will call you to confirm the artwork and delivery details.",
  },
  {
    q: "Do you offer delivery?",
    a: "Yes. Delivery availability, cost, and timing depend on your location and will be confirmed by our team before dispatch.",
  },
  {
    q: "How should I care for my painting?",
    a: "Keep it away from direct sunlight, moisture, and extreme temperatures. Remove dust gently with a soft, dry cloth—never use water or cleaning chemicals.",
  },
  {
    q: "Can I return or exchange a painting?",
    a: "Return and exchange eligibility depends on the artwork and order status. If an item arrives damaged or incorrect, contact us promptly with your order details.",
  },
];

export function ProductLanding() {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [activeSlide, setActiveSlide] = useState(0);
  const total = useMemo(() => PRODUCT.salePrice * quantity, [quantity]);

  const goToCheckout = () => {
    router.push(`/checkout?product=${PRODUCT.id}&quantity=${quantity}`);
  };

  const nextSlide = useCallback(() => {
    setActiveSlide((current) => (current + 1) % PRODUCT_VIEWS.length);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(nextSlide, 5500);
    return () => window.clearInterval(interval);
  }, [nextSlide]);

  return (
    <main className="overflow-hidden">
      <header className="absolute inset-x-0 top-0 z-30">
        <div className="page-shell flex h-20 items-center justify-between">
          <a href="#top" className="rounded-xl bg-cream/95 px-2.5 py-1.5 shadow-lg backdrop-blur" aria-label="Creative Canvas home">
            <img
              src="/images/creative-canvas-logo.png"
              alt="Creative Canvas — Nepa Art and Craft"
              className="h-auto w-32 sm:w-48"
              width="2172"
              height="724"
            />
          </a>
          <button className="secondary-button !border-white/30 !bg-white/10 !px-4 !text-white hover:!bg-white/20 sm:!px-6" onClick={goToCheckout}>
            Order now <ArrowRight size={16} />
          </button>
        </div>
      </header>

      <section id="top" className="relative min-h-[760px] bg-ink text-white lg:min-h-[800px]">
        <div className="absolute inset-0">
          <ArtworkCrop
            position="0% 0%"
            label="Handmade Himalayan village painting by Creative Canvas"
            className="size-full opacity-70"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(18,27,23,0.95)_0%,rgba(18,27,23,0.78)_45%,rgba(18,27,23,0.12)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(18,27,23,0.55),transparent_40%)]" />
        </div>
        <div className="page-shell relative flex min-h-[760px] items-end pb-20 pt-36 lg:min-h-[800px] lg:items-center lg:pb-0">
          <div className="float-in max-w-2xl">
            <p className="mb-6 text-xs font-bold uppercase tracking-[0.28em] text-[#f2c270]">
              Handmade in Nepal · Cash on delivery
            </p>
            <h1 className="display-title max-w-xl">Give your walls a story to tell.</h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-white/78 sm:text-lg">
              Unique handmade paintings inspired by nature, place, and emotion—created to bring warmth, originality, and meaning into your space.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button className="primary-button" onClick={goToCheckout}>
                Purchase now <ArrowRight size={17} />
              </button>
              <a className="secondary-button !border-white/30 !bg-white/10 !text-white hover:!bg-white/20" href="#collection">
                Explore the paintings
              </a>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 right-0 hidden rounded-tl-[2.5rem] border-l border-t border-white/15 bg-white/10 px-8 py-5 backdrop-blur-md lg:flex lg:items-center lg:gap-8">
          <div>
            <span className="block text-xs uppercase tracking-widest text-white/55">Starting at</span>
            <span className="font-display text-3xl">{formatPrice(PRODUCT.salePrice)}</span>
          </div>
          <div className="h-10 w-px bg-white/20" />
          <div>
            <span className="block text-xs uppercase tracking-widest text-white/55">Offer</span>
            <span className="font-display text-3xl">5% off</span>
          </div>
        </div>
      </section>

      <section aria-label="Order benefits" className="border-b border-ink/10 bg-cream">
        <div className="page-shell grid divide-y divide-ink/10 py-2 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            [ShieldCheck, "Cash on delivery", "Pay when your artwork arrives"],
            [Truck, "Delivery across Nepal", "Charge confirmed by location"],
            [Heart, "Personal support", "We call to confirm every order"],
          ].map(([Icon, title, text]) => (
            <div key={String(title)} className="flex items-center gap-4 px-2 py-6 sm:px-6">
              <Icon className="shrink-0 text-terracotta" size={24} strokeWidth={1.7} />
              <div>
                <p className="font-bold">{String(title)}</p>
                <p className="mt-1 text-sm text-ink/58">{String(text)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="collection" className="bg-paper py-20 sm:py-28">
        <div className="page-shell grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-cream shadow-soft">
              {PRODUCT_VIEWS.map((view, index) => (
                <ArtworkCrop
                  key={view.id}
                  position={view.position}
                  label={view.label}
                  className={`absolute inset-0 size-full transition duration-700 ${
                    index === activeSlide ? "scale-100 opacity-100" : "scale-[1.03] opacity-0"
                  }`}
                />
              ))}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/65 to-transparent p-6 pt-16">
                <p className="text-sm font-semibold text-white">Artwork {activeSlide + 1} / {PRODUCT_VIEWS.length}</p>
                <div className="flex gap-2">
                  <button
                    aria-label="Previous painting"
                    className="grid size-11 place-items-center rounded-full border border-white/30 bg-black/20 text-white backdrop-blur hover:bg-black/40"
                    onClick={() => setActiveSlide((activeSlide - 1 + PRODUCT_VIEWS.length) % PRODUCT_VIEWS.length)}
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    aria-label="Next painting"
                    className="grid size-11 place-items-center rounded-full border border-white/30 bg-black/20 text-white backdrop-blur hover:bg-black/40"
                    onClick={nextSlide}
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-4 gap-3">
              {PRODUCT_VIEWS.map((view, index) => (
                <button
                  key={view.id}
                  aria-label={`Show ${view.label}`}
                  aria-current={index === activeSlide}
                  className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition ${
                    index === activeSlide ? "border-terracotta" : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                  onClick={() => setActiveSlide(index)}
                >
                  <ArtworkCrop position={view.position} label="" className="absolute inset-0 size-full" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow">The Creative Canvas collection</p>
            <h2 className="section-title mt-4">Art that makes a space feel personal.</h2>
            <p className="mt-6 leading-7 text-ink/65">
              From colorful mountain landscapes to peaceful village scenes, each canvas is crafted to turn an ordinary wall into a place of beauty and inspiration.
            </p>
            <ul className="mt-7 grid gap-3 text-sm font-semibold text-ink/78 sm:grid-cols-2">
              {["Original handmade artwork", "Nature-inspired subjects", "Ideal for home or office", "Thoughtful gifting choice"].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="grid size-5 place-items-center rounded-full bg-terracotta/10 text-xs text-terracotta">✓</span>
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-9 border-y border-ink/10 py-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-ink/50 line-through">{formatPrice(PRODUCT.price)}</p>
                  <div className="mt-1 flex items-center gap-3">
                    <span className="font-display text-4xl font-semibold">{formatPrice(PRODUCT.salePrice)}</span>
                    <span className="rounded-full bg-terracotta/10 px-3 py-1 text-xs font-bold text-terracotta">5% OFF</span>
                  </div>
                  <p className="mt-1 text-xs text-ink/50">Starting price per painting</p>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink/50" htmlFor="quantity">
                    Quantity
                  </label>
                  <div className="flex items-center rounded-full border border-ink/15 bg-white p-1">
                    <button
                      aria-label="Decrease quantity"
                      className="grid size-9 place-items-center rounded-full hover:bg-cream disabled:opacity-35"
                      disabled={quantity <= 1}
                      onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                    >
                      <Minus size={16} />
                    </button>
                    <span id="quantity" className="min-w-10 text-center font-bold">{quantity}</span>
                    <button
                      aria-label="Increase quantity"
                      className="grid size-9 place-items-center rounded-full hover:bg-cream disabled:opacity-35"
                      disabled={quantity >= 10}
                      onClick={() => setQuantity((value) => Math.min(10, value + 1))}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
                <span className="text-sm font-semibold text-ink/60">Your total</span>
                <span className="font-display text-2xl font-semibold">{formatPrice(total)}</span>
              </div>
              <p className="mt-3 text-xs leading-5 text-ink/50">{PRODUCT.deliveryText}. Final artwork size and availability are confirmed by phone.</p>
            </div>

            <button className="primary-button mt-7 w-full" onClick={goToCheckout}>
              Buy now · {formatPrice(total)} <ArrowRight size={17} />
            </button>
            <p className="mt-3 text-center text-xs text-ink/48">No online payment required · Cash on Delivery</p>
          </div>
        </div>
      </section>

      <section className="bg-ink py-20 text-white sm:py-28">
        <div className="page-shell">
          <div className="max-w-2xl">
            <p className="eyebrow !text-[#f2c270]">Why choose handmade art</p>
            <h2 className="section-title mt-4">More than decoration. A piece of how you see the world.</h2>
          </div>
          <div className="mt-12 grid gap-px overflow-hidden rounded-[2rem] bg-white/12 md:grid-cols-2 lg:grid-cols-3">
            {benefits.map(({ icon: Icon, title, text }) => (
              <article key={title} className="bg-ink p-7 sm:p-8">
                <Icon className="text-[#f2c270]" size={27} strokeWidth={1.5} />
                <h3 className="mt-6 font-display text-2xl">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/60">{text}</p>
              </article>
            ))}
          </div>
          <button className="primary-button mt-10" onClick={goToCheckout}>
            Order your canvas <ArrowRight size={17} />
          </button>
        </div>
      </section>

      <section className="bg-cream py-20 sm:py-28">
        <div className="page-shell">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="eyebrow">From our customers</p>
              <h2 className="section-title mt-4">Loved in the spaces that matter.</h2>
            </div>
            <div className="flex items-center gap-2 text-sm font-bold">
              <div className="flex text-gold" aria-label="Five out of five stars">
                {Array.from({ length: 5 }).map((_, index) => <Star key={index} size={17} fill="currentColor" />)}
              </div>
              5.0 customer stories
            </div>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial, index) => (
              <figure
                key={testimonial.name}
                className={`rounded-[1.7rem] border border-ink/10 bg-paper p-7 ${index === 0 ? "lg:col-span-2 lg:p-9" : ""}`}
              >
                <div className="flex text-gold">{Array.from({ length: 5 }).map((_, star) => <Star key={star} size={15} fill="currentColor" />)}</div>
                <blockquote className={`mt-5 font-display leading-snug ${index === 0 ? "text-3xl" : "text-2xl"}`}>
                  “{testimonial.quote}”
                </blockquote>
                <figcaption className="mt-6 text-sm font-extrabold">— {testimonial.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-paper py-20 sm:py-28">
        <div className="page-shell grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div>
            <p className="eyebrow">Questions, answered</p>
            <h2 className="section-title mt-4">Everything you need to know.</h2>
            <p className="mt-5 max-w-sm leading-7 text-ink/58">Still deciding? Place your order and our team will call to confirm the artwork, size, availability, and delivery before dispatch.</p>
          </div>
          <div className="divide-y divide-ink/12 border-y border-ink/12">
            {faqs.map((faq, index) => (
              <details key={faq.q} className="group py-1" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-base font-extrabold marker:content-none">
                  {faq.q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-cream text-lg transition group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-2xl pb-6 pr-10 text-sm leading-7 text-ink/60">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-terracotta py-20 text-white sm:py-24">
        <div className="absolute -right-20 -top-32 size-96 rounded-full border border-white/15" />
        <div className="absolute -right-4 -top-10 size-64 rounded-full border border-white/15" />
        <div className="page-shell relative flex flex-col justify-between gap-9 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-white/65">Make your space meaningful</p>
            <h2 className="mt-4 font-display text-5xl leading-[1.02] sm:text-6xl">Find the artwork that feels like it belongs.</h2>
          </div>
          <button className="secondary-button shrink-0 !border-white/30 !bg-white !px-8 !text-terracotta" onClick={goToCheckout}>
            Purchase now <ArrowRight size={17} />
          </button>
        </div>
      </section>

      <footer className="bg-ink py-10 text-white/60">
        <div className="page-shell flex flex-col gap-5 text-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-block rounded-xl bg-cream px-3 py-2">
              <img
                src="/images/creative-canvas-logo.png"
                alt="Creative Canvas — Nepa Art and Craft"
                className="h-auto w-52"
                width="2172"
                height="724"
              />
            </div>
            <p className="mt-3">Bringing art to life, one painting at a time.</p>
          </div>
          <a className="transition hover:text-white" href="mailto:kasalawatnisha051@gmail.com">kasalawatnisha051@gmail.com</a>
          <p>© {new Date().getFullYear()} Creative Canvas</p>
        </div>
      </footer>
    </main>
  );
}
