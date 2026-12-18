import Link from "next/link";
import ProductGrid from "./ProductGrid";
import { ArrowUpRight } from "./Icons";
import type { Product } from "../lib/data";

export default function BestCollection({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="wrapper py-12 md:py-16">
      <div className="mx-auto mb-9 max-w-2xl text-center">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand">Top rated gadgets</span>
        <h2 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-ink md:text-[38px]">Best Sellers</h2>
        <p className="mx-auto mt-3 max-w-xl text-[13px] leading-relaxed text-muted">
          Discover our carefully curated collection of premium electronics, hand-picked by Devicetechmart.
        </p>
      </div>
      <ProductGrid products={products.slice(0, 4)} />
      <div className="mt-9 text-center">
        <Link
          href="/collection"
          className="inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3 text-[12px] font-bold text-white shadow-[0_14px_28px_-14px_var(--color-brand)] transition-colors hover:bg-brand-dark"
        >
          View All Products <ArrowUpRight className="size-3" />
        </Link>
      </div>
    </section>
  );
}
