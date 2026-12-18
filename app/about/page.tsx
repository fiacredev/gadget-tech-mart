import Link from "next/link";
import Breadcrumb from "../components/BreadCrumb";

export const metadata = { title: "About | Devicetechmart" };

export default function AboutPage() {
  return (
    <main className="wrapper py-8 md:py-12">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "About" }]} />
      <div className="max-w-2xl">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand">Who we are</span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] md:text-4xl">
          About <span className="text-brand">Devicetechmart</span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Devicetechmart is a single independent electronics store in Kigali. We curate every device we sell —
          from smartwatches and laptops to phones, JBL speakers, chargers and smart lights — so you can shop
          the latest gadgets at fair prices with one trusted team behind every order.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Browse by category to compare gadgets in our catalogue, check live stock and choose the exact option
          you want. Once you order, our store prepares everything for free pickup at Store G-01 or delivers it
          straight to your door in one simple delivery.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/collection" className="rounded-full bg-brand px-6 py-2.5 text-xs font-bold text-white transition-colors hover:bg-brand-dark">
            Shop the collection
          </Link>
          <Link href="/#contact" className="rounded-full border border-ink px-6 py-2.5 text-xs font-bold transition-colors hover:bg-ink hover:text-white">
            Contact our store
          </Link>
        </div>
      </div>
    </main>
  );
}
