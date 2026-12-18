import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Breadcrumb from "../../components/BreadCrumb";
import GadgetImage from "../../components/GadgetImage";
import AddToCart from "../../components/AddToCart";
import ProductGrid from "../../components/ProductGrid";
import { getProduct, getProducts, money } from "../../lib/api";

export const metadata: Metadata = { title: "Product | Devicetechmart" };

function ProductSkeleton() {
  return (
    <div className="wrapper py-8 md:py-12">
      <div className="grid gap-10 md:grid-cols-2">
        <div className="aspect-square animate-pulse rounded-[28px] bg-surface" />
        <div className="space-y-4">
          <div className="h-4 w-24 animate-pulse rounded bg-surface" />
          <div className="h-9 w-3/4 animate-pulse rounded bg-surface" />
          <div className="h-7 w-28 animate-pulse rounded bg-surface" />
          <div className="h-24 w-full animate-pulse rounded bg-surface" />
        </div>
      </div>
    </div>
  );
}

async function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const shop = product.shop;
  const related = await getProducts({ shop: product.shopId, limit: 5 }).catch(() => ({ products: [] }));
  const more = related.products.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <main className="wrapper py-8 md:py-12">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Products", href: "/collection" }, { label: product.name }]} />
      <div className="grid gap-10 md:grid-cols-2">
        <div className="relative grid aspect-square place-items-center overflow-hidden rounded-[28px] border border-black/5 bg-[linear-gradient(160deg,#f7fbfe_0%,#e5f2fa_100%)] p-10">
          <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-brand shadow-sm">
            {product.category}
          </span>
          <GadgetImage src={product.images[0]} alt={product.name} priority className="h-full w-full object-contain drop-shadow-[0_24px_30px_rgba(13,42,62,0.16)]" />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand">{product.brand || product.category}</p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-[-0.03em] md:text-4xl">{product.name}</h1>
          <p className="mt-3 text-2xl font-extrabold text-ink">{money(product.price)}</p>
          <div className="mt-4 inline-flex items-center gap-3 rounded-full border border-black/5 bg-surface px-4 py-2 text-xs">
            <span className="grid size-7 place-items-center rounded-full bg-brand px-2 text-[10px] font-bold text-white">
              {shop?.doorNumber || "G-01"}
            </span>
            <span className="font-bold">{shop?.name ?? "Devicetechmart"}</span>
            <span className="text-muted">Pickup available</span>
          </div>
          <p className="mt-6 max-w-md text-[13px] leading-relaxed text-muted">{product.description}</p>
          <div className="mt-8">
            <AddToCart productId={product.id} sizes={product.sizes} />
          </div>
        </div>
      </div>

      {more.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-lg font-extrabold tracking-tight">More from {shop?.name ?? "Devicetechmart"}</h2>
          <ProductGrid products={more} />
        </section>
      )}
    </main>
  );
}

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}
