"use client";
import { useState } from "react";
import Link from "next/link";
import GadgetImage from "./GadgetImage";
import BrushSplash from "./BrushSplash";
import { ArrowUpRight, ChevronIcon, HeartIcon, MapPinIcon, MusicIcon, WatchIcon } from "./Icons";

type HeroGadget = { id: string; label: string; image: string; description?: string };

const featurePills = [
  { label: "Fitness Tracking", icon: HeartIcon, position: "left-0 top-[11%] sm:-left-3", delay: "" },
  { label: "Music Control", icon: MusicIcon, position: "right-0 top-[30%] sm:-right-4", delay: "animate-floaty-delayed" },
  { label: "Compatibility", icon: WatchIcon, position: "bottom-[23%] right-1 sm:-right-2", delay: "" },
  { label: "GPS Tracking", icon: MapPinIcon, position: "bottom-[8%] left-[7%] sm:left-[4%]", delay: "animate-floaty-delayed" },
];

export default function Hero({ gadgets }: { gadgets: HeroGadget[] }) {
  const [active, setActive] = useState(0);
  const list = gadgets.length ? gadgets : [{ id: "gb-techfit-pro", label: "TechFit Pro Smartwatch", image: "/gadgets/watch-2.jpg" }];
  const current = list[Math.min(active, list.length - 1)];
  const step = (d: number) => setActive((a) => (a + d + list.length) % list.length);
  const learnHref = current.id.startsWith("h") ? "/collection" : `/product/${current.id}`;

  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#f3fbff_0%,#e9f6fd_46%,#ffffff_100%)]">
      <div aria-hidden className="pointer-events-none absolute -left-24 top-10 size-72 rounded-full bg-brand/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-16 bottom-0 size-96 rounded-full bg-brand/10 blur-3xl" />

      <div className="wrapper relative grid items-center gap-8 pb-10 pt-12 lg:min-h-[590px] lg:grid-cols-[1.02fr_1fr] lg:gap-4 lg:pb-12 lg:pt-14">
        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white/80 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-brand shadow-sm">
            <span className="size-1.5 rounded-full bg-brand" />
            New drop · Smart living
          </span>
          <h1 className="mt-5 text-[38px] font-extrabold leading-[1.02] tracking-[-0.035em] text-ink sm:text-[54px] lg:text-[62px]">
            Introducing Our <span className="text-brand">Top Pick</span> of the Week
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
            {current.id === "gb-techfit-pro"
              ? "Behold the TechFit Pro Smartwatch, the ultimate companion for modern living."
              : `Behold the ${current.label} — a smarter everyday essential, picked by our gadget experts this week.`}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href={learnHref}
              className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 text-[13px] font-bold text-white shadow-[0_16px_30px_-16px_var(--color-brand)] transition-all hover:-translate-y-0.5 hover:bg-brand-dark"
            >
              Learn More <ArrowUpRight className="size-3.5" />
            </Link>
            <Link
              href="/collection"
              className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-7 py-3.5 text-[13px] font-bold text-ink transition-colors hover:border-brand hover:text-brand"
            >
              Explore Collection
            </Link>
          </div>
          <dl className="mt-9 flex flex-wrap gap-x-8 gap-y-3 text-[12px]">
            {[
              ["Free pickup", "at our store"],
              ["1-year warranty", "on new devices"],
              ["100% genuine", "curated gadgets"],
            ].map(([title, sub]) => (
              <div key={title}>
                <dt className="font-bold text-ink">{title}</dt>
                <dd className="text-muted">{sub}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="relative aspect-square">
            <BrushSplash className="absolute inset-0 h-full w-full text-brand" />
            <div aria-hidden className="absolute left-1/2 top-1/2 size-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/55 blur-2xl" />
            <div key={current.id} className="animate-fade-rise absolute inset-[14%] grid place-items-center">
              <GadgetImage
                src={current.image}
                alt={current.label}
                priority
                className="h-full w-full object-contain drop-shadow-[0_34px_34px_rgba(13,42,62,0.28)] [mask-image:radial-gradient(circle_at_center,black_54%,transparent_76%)] [-webkit-mask-image:radial-gradient(circle_at_center,black_54%,transparent_76%)]"
              />
            </div>

            {featurePills.map(({ label, icon: Icon, position, delay }) => (
              <div
                key={label}
                className={`absolute z-10 flex items-center gap-2 rounded-full border border-white/80 bg-white/95 px-3.5 py-2 text-[11px] font-bold text-ink shadow-[0_14px_30px_-14px_rgba(13,42,62,0.45)] backdrop-blur ${position} animate-floaty ${delay}`}
              >
                <span className="grid size-6 place-items-center rounded-full bg-sky text-brand">
                  <Icon className="size-3.5" />
                </span>
                {label}
              </div>
            ))}
          </div>

          <div className="relative z-10 -mt-2 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous featured gadget"
              className="grid size-8 place-items-center rounded-full border border-black/10 bg-white text-muted shadow-sm transition-colors hover:border-brand hover:text-brand"
            >
              <ChevronIcon dir="left" />
            </button>
            <div className="flex items-center gap-1.5 rounded-full border border-black/5 bg-white/90 p-1.5 shadow-sm backdrop-blur" role="group" aria-label="Featured gadgets">
              {list.slice(0, 5).map((gadget, index) => (
                <button
                  key={gadget.id}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={gadget.label}
                  aria-pressed={index === active}
                  className={`size-11 overflow-hidden rounded-full border-2 bg-sky p-0.5 transition-all ${
                    index === active ? "scale-110 border-brand" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                >
                  <GadgetImage src={gadget.image} alt="" className="size-full rounded-full object-cover" />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next featured gadget"
              className="grid size-8 place-items-center rounded-full border border-black/10 bg-white text-muted shadow-sm transition-colors hover:border-brand hover:text-brand"
            >
              <ChevronIcon />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
