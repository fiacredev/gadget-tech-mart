"use client";
import { useEffect, useMemo, useState } from "react";
import ProductGrid from "./ProductGrid";
import { SearchIcon } from "./Icons";
import { getProducts, type PageMeta, type Product } from "../lib/api";

const field =
  "rounded-full border border-black/10 bg-white px-4 py-3 text-xs text-ink shadow-sm outline-none transition-colors focus:border-brand";
const sortMap = { new: "newest", low: "price_asc", high: "price_desc", popular: "popular" } as const;

const categoryOptions = [
  { value: "all", label: "All categories" },
  { value: "smartwatches", label: "Smartwatches" },
  { value: "laptops", label: "Laptops" },
  { value: "phones", label: "Phones" },
  { value: "audio", label: "Headphones & Earbuds" },
  { value: "speakers", label: "Bluetooth Speakers" },
  { value: "chargers", label: "Chargers & Power" },
  { value: "lights", label: "Smart Lights" },
  { value: "accessories", label: "Accessories" },
];

export default function CollectionBrowser() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<keyof typeof sortMap>("popular");
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      setLoading(true);
      setError(null);
      getProducts({
        q: q.trim() || undefined,
        category: category === "all" ? undefined : category,
        sort: sortMap[sort],
        page,
        limit: 16,
      })
        .then((data) => {
          if (cancelled) return;
          setProducts(data.products);
          setMeta(data.meta);
        })
        .catch((err: unknown) => {
          if (!cancelled) setError(err instanceof Error ? err.message : "Could not load gadgets.");
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [q, category, sort, page]);

  const pages = useMemo(() => (meta ? Array.from({ length: meta.pages }, (_, i) => i + 1) : []), [meta]);

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-[24px] border border-black/5 bg-surface p-3">
        <label className="relative min-w-56 flex-1">
          <span className="sr-only">Search gadgets</span>
          <SearchIcon className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search gadgets, brands or categories"
            className={`${field} w-full pl-10`}
          />
        </label>
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
          className={field}
        >
          {categoryOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as keyof typeof sortMap);
            setPage(1);
          }}
          aria-label="Sort products"
          className={field}
        >
          <option value="popular">Most popular</option>
          <option value="new">Newest</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>

      <p className="mb-6 text-xs text-muted" aria-live="polite">
        {loading ? "Loading gadgets…" : `${meta?.total ?? products.length} gadget${(meta?.total ?? products.length) === 1 ? "" : "s"} found`}
      </p>

      {error ? (
        <div className="py-16 text-center text-sm text-muted">
          <p>{error}</p>
          <p className="mt-2 text-xs">Make sure the Devicetechmart API is running on port 5000.</p>
        </div>
      ) : loading && !products.length ? (
        <div className="grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i}>
              <div className="aspect-square animate-pulse rounded-[22px] bg-surface" />
              <div className="mt-3 h-3 w-3/4 animate-pulse rounded bg-surface" />
            </div>
          ))}
        </div>
      ) : products.length ? (
        <>
          <ProductGrid products={products} />
          {pages.length > 1 && (
            <nav aria-label="Pagination" className="mt-10 flex flex-wrap justify-center gap-2">
              {pages.map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  aria-current={p === page ? "page" : undefined}
                  className={`size-9 rounded-full border text-xs font-semibold transition-colors ${
                    p === page ? "border-brand bg-brand text-white" : "border-black/10 bg-white hover:border-brand"
                  }`}
                >
                  {p}
                </button>
              ))}
            </nav>
          )}
        </>
      ) : (
        <p className="py-16 text-center text-sm text-muted">No gadgets match. Try another name or category.</p>
      )}
    </>
  );
}
