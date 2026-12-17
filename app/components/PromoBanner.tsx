import Link from "next/link";
import GadgetImage from "./GadgetImage";
import BrushSplash from "./BrushSplash";
import { ArrowUpRight } from "./Icons";

export default function PromoBanner() {
  return (
    <section className="wrapper space-y-6 py-8 md:space-y-10 md:py-12">
      <div className="grid items-center gap-6 overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,#f4fbff_0%,#e9f5fc_100%)] px-6 py-10 md:grid-cols-2 md:px-14 md:py-12">
        <div className="relative z-10 max-w-md">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">Smart upgrades</span>
          <h2 className="mt-2 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-ink md:text-[42px]">
            Get your next must-have Gadget
          </h2>
          <p className="mt-4 text-[13px] leading-relaxed text-muted">
            Discover our latest smart devices, designed to elevate your daily life and keep you connected.
            From smartwatches to wireless audio, find the tech that fits your routine.
          </p>
          <Link
            href="/collection"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3 text-[12px] font-bold text-white shadow-[0_14px_28px_-14px_var(--color-brand)] transition-colors hover:bg-brand-dark"
          >
            Shop Now <ArrowUpRight className="size-3" />
          </Link>
        </div>
        <div className="relative mx-auto aspect-square w-full max-w-[380px]">
          <BrushSplash className="absolute inset-0 h-full w-full text-brand" />
          <GadgetImage
            src="/gadgets/headphones-2.jpg"
            alt="Wireless over-ear headphones"
            className="animate-fade-rise absolute inset-[8%] h-[84%] w-[84%] object-contain drop-shadow-[0_28px_28px_rgba(13,42,62,0.25)] [mask-image:radial-gradient(circle_at_center,black_50%,transparent_73%)] [-webkit-mask-image:radial-gradient(circle_at_center,black_50%,transparent_73%)]"
          />
          <span className="absolute right-2 top-8 rounded-full border border-white/70 bg-white/95 px-3.5 py-2 text-[11px] font-bold text-ink shadow-lg backdrop-blur">
            Up to 38h battery
          </span>
          <span className="animate-floaty absolute bottom-6 left-0 rounded-full border border-white/70 bg-white/95 px-3.5 py-2 text-[11px] font-bold text-brand shadow-lg backdrop-blur">
            Free store pickup
          </span>
        </div>
      </div>

      <div className="grid items-center gap-6 overflow-hidden rounded-[32px] bg-white px-6 py-10 md:grid-cols-2 md:px-14 md:py-12">
        <div className="relative order-2 mx-auto aspect-square w-full max-w-[380px] md:order-1">
          <BrushSplash className="absolute inset-0 h-full w-full -scale-x-100 text-brand/90" />
          <GadgetImage
            src="/gadgets/earbuds-1.jpg"
            alt="Wireless earbuds in charging case"
            className="animate-fade-rise absolute inset-[9%] h-[82%] w-[82%] object-contain drop-shadow-[0_28px_28px_rgba(13,42,62,0.22)] [mask-image:radial-gradient(circle_at_center,black_50%,transparent_74%)] [-webkit-mask-image:radial-gradient(circle_at_center,black_50%,transparent_74%)]"
          />
          <span className="absolute left-2 bottom-10 rounded-full border border-white/70 bg-white/95 px-3.5 py-2 text-[11px] font-bold text-ink shadow-lg backdrop-blur">
            Save 20% this week
          </span>
        </div>
        <div className="relative z-10 order-1 max-w-md md:order-2 md:justify-self-end">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand">Weekly deals</span>
          <h2 className="mt-2 text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-ink md:text-[42px]">
            Discover exclusive offers
          </h2>
          <p className="mt-4 text-[13px] leading-relaxed text-muted">
            Take advantage of our limited-time offers and enjoy discounts on your favourite gadgets.
            Shop now and upgrade your everyday setup for less.
          </p>
          <Link
            href="/collection"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3 text-[12px] font-bold text-white shadow-[0_14px_28px_-14px_var(--color-brand)] transition-colors hover:bg-brand-dark"
          >
            Shop Now <ArrowUpRight className="size-3" />
          </Link>
        </div>
      </div>
    </section>
  );
}
