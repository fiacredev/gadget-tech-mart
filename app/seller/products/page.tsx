"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AccountShell from "../../components/AccountShell";
import GadgetImage from "../../components/GadgetImage";
import { useAuth } from "../../lib/Auth";
import { ApiError, money, sellerApi, type PageMeta, type Product } from "../../lib/api";

const field = "rounded-full border border-black/15 bg-white px-4 py-2.5 text-xs outline-none focus:border-brand";

export default function SellerProductsPage() {
  return (
    <AccountShell role="seller" title="Products" active="/seller/products">
      <SellerProducts />
    </AccountShell>
  );
}

function SellerProducts() {
  const { ready, seller } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [lowStock, setLowStock] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    sellerApi.listProducts({ q: q.trim() || undefined, status: status === "all" ? undefined : status, lowStock: lowStock || undefined, page, limit: 20 })
      .then((data) => { setProducts(data.products); setMeta(data.meta); })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load products."))
      .finally(() => setLoading(false));
  }, [q, status, lowStock, page]);

  useEffect(() => {
    if (!ready || !seller) return;
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [ready, seller, load]);

  async function remove(product: Product) {
    if (!window.confirm(`Delete ${product.name}? This cannot be undone.`)) return;
    setDeleting(product.id);
    setError(null);
    try {
      await sellerApi.deleteProduct(product.id);
      setProducts((current) => current.filter((item) => item.id !== product.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete this product.");
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search products" aria-label="Search products" className={`${field} min-w-56 flex-1`} />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status" className={field}>
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
        <label className="flex items-center gap-2 rounded-full border border-black/15 px-4 py-2.5 text-xs">
          <input type="checkbox" checked={lowStock} onChange={(e) => { setLowStock(e.target.checked); setPage(1); }} />
          Low stock only
        </label>
        <Link href="/seller/products/new" className="ml-auto rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">New product</Link>
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</p>}

      {loading && !products.length ? (
        <div className="space-y-3">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-surface" />)}</div>
      ) : products.length ? (
        <>
          <ul className="divide-y divide-black/10 rounded-2xl border border-black/10">
            {products.map((product) => (
              <li key={product.id} className="flex flex-wrap items-center gap-4 p-4">
                <Link href={`/seller/products/${product.id}`} className="grid size-20 shrink-0 place-items-center rounded-xl bg-surface p-2">
                  <GadgetImage src={product.images[0]} alt={product.name} className="w-full" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/seller/products/${product.id}`} className="truncate text-xs font-semibold hover:text-brand">{product.name}</Link>
                  <p className="mt-1 text-[11px] text-muted">
                    {money(product.price)} · {product.sizes.length} sizes · {product.totalQuantity} in stock
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-[10px]">
                    <span className="rounded-full bg-surface px-2 py-1 capitalize">{product.status}</span>
                    {product.totalQuantity === 0 ? (
                      <span className="rounded-full bg-red-100 px-2 py-1 text-red-700">Out of stock</span>
                    ) : product.totalQuantity <= 3 ? (
                      <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-800">Low stock</span>
                    ) : null}
                  </div>
                </div>
                <div className="flex gap-3 text-[11px]">
                  <Link href={`/seller/products/${product.id}`} className="rounded-full border border-black/15 px-4 py-2 font-semibold hover:border-brand hover:text-brand">Edit</Link>
                  <button onClick={() => remove(product)} disabled={deleting === product.id}
                    className="rounded-full border border-red-300 px-4 py-2 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50">
                    {deleting === product.id ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {meta && meta.pages > 1 && (
            <nav aria-label="Pagination" className="mt-8 flex justify-center gap-2">
              {Array.from({ length: meta.pages }, (_, i) => i + 1).map((value) => (
                <button key={value} onClick={() => setPage(value)} aria-current={value === page ? "page" : undefined}
                  className={`size-9 rounded-full border text-xs font-semibold ${value === page ? "border-brand bg-brand text-white" : "border-black/15 hover:border-brand"}`}>
                  {value}
                </button>
              ))}
            </nav>
          )}
        </>
      ) : (
        <div className="rounded-2xl bg-surface p-10 text-center">
          <p className="text-sm text-muted">No products match this view.</p>
          <Link href="/seller/products/new" className="mt-4 inline-block rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">Add your first product</Link>
        </div>
      )}
    </div>
  );
}
