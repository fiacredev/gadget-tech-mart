import GadgetImage from "./GadgetImage";
import { BoltIcon, ShieldIcon } from "./Icons";

export default function AboutDevicetechmart() {
  return (
    <section id="about" className="wrapper py-12 md:py-16">
      <div className="mx-auto max-w-2xl text-center">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand">Who we are</span>
        <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-ink md:text-[38px]">
          ABOUT <span className="text-brand">Devicetechmart</span>
        </h2>
        <p className="mt-4 text-[13px] leading-relaxed text-muted">
          At Devicetechmart, we&apos;re passionate about bringing you the latest and greatest in electronics and
          gadgets. From smartwatches and laptops to chargers, speakers, lights and phones, we carefully curate
          every product in our store — so you can compare, choose and check out with confidence.
        </p>
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="relative min-h-[320px] overflow-hidden rounded-[28px] bg-ink">
          <GadgetImage
            src="/gadgets/headphones-1.jpg"
            alt="Premium wireless headphones"
            priority
            className="absolute inset-0 h-full w-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-7 text-white">
            <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur">
              Your trusted gadget store
            </span>
            <p className="mt-3 max-w-md text-[13px] leading-relaxed text-white/85">
              Shop our curated range, compare the latest devices and enjoy one delivery or free pickup from
              Devicetechmart&apos;s store.
            </p>
          </div>
        </div>

        <div className="grid gap-5">
          <div className="rounded-[28px] bg-gradient-to-br from-brand to-brand-dark p-7 text-white shadow-[0_24px_44px_-28px_var(--color-brand)]">
            <span className="grid size-11 place-items-center rounded-2xl bg-white/15">
              <BoltIcon className="size-5" />
            </span>
            <h3 className="mt-5 text-lg font-extrabold tracking-tight">Premium quality gadgets</h3>
            <p className="mt-2 text-[12px] leading-relaxed text-white/85">
              Every device is hand-picked by our team and checked before it reaches your door, so you always
              know exactly what you are getting.
            </p>
          </div>
          <div className="rounded-[28px] border border-brand/10 bg-sky p-7 text-ink">
            <span className="grid size-11 place-items-center rounded-2xl bg-white text-brand shadow-sm">
              <ShieldIcon className="size-5" />
            </span>
            <h3 className="mt-5 text-lg font-extrabold tracking-tight">One store, full support</h3>
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Browse real stock availability, pick up in person at Store G-01 or have your whole order
              delivered together for one simple fee.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
