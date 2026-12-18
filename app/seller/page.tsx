"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AccountShell from "../components/AccountShell";
import { useAuth } from "../lib/Auth";
import { money, orderSaleTotal, paymentStatusLabel, sellerApi, type Order, type Product } from "../lib/api";
import { CREDIT_REDEMPTION_THRESHOLD } from "../lib/credits";

export default function SellerOverviewPage() {
  return (
    <AccountShell role="seller" title="Overview" active="/seller">
      <SellerOverview />
    </AccountShell>
  );
}

function SellerOverview() {
  const { ready, seller } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || !seller) return;
    Promise.all([sellerApi.listProducts({ limit: 100 }), sellerApi.listOrders({ limit: 10 })])
      .then(([productData, orderData]) => {
        setProducts(productData.products);
        setOrders(orderData.orders);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load your dashboard."))
      .finally(() => setLoading(false));
  }, [ready, seller]);

  if (loading) return <div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-surface" />)}</div>;

  const lowStock = products.filter((product) => product.totalQuantity <= 3);
  const pending = orders.filter((order) => order.status === "pending");
  const revenue = orders
    .filter((order) => order.status === "completed")
    .reduce((sum, order) => sum + orderSaleTotal(order), 0);

  return (
    <div className="space-y-8">
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Active products", value: products.filter((p) => p.status === "active").length, href: "/seller/products" },
          { label: "Low stock", value: lowStock.length, href: "/seller/products?lowStock=1" },
          { label: "Pending orders", value: pending.length, href: "/seller/orders?status=pending" },
          { label: "Completed sales", value: money(revenue), href: "/seller/orders?status=completed" },
        ].map((card) => (
          <Link key={card.label} href={card.href} className="rounded-2xl bg-surface p-6 transition-colors hover:bg-[#efefef]">
            <p className="text-[11px] uppercase tracking-wide text-muted">{card.label}</p>
            <p className="mt-2 text-2xl font-bold">{card.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-black/10 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Latest orders</h2>
            <Link href="/seller/orders" className="text-[11px] text-brand underline">All orders</Link>
          </div>
          {orders.length ? (
            <ul className="mt-4 divide-y divide-black/10 text-xs">
              {orders.slice(0, 5).map((order) => (
                <li key={order.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">{order.orderNumber}</p>
                    <p className="text-[11px] text-muted">{order.contact.name} · {order.items.length} items</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{money(orderSaleTotal(order))}</p>
                    <p className="text-[11px] capitalize text-muted">
                      {order.status}
                      {order.checkout?.paymentStatus ? ` · ${paymentStatusLabel[order.checkout.paymentStatus]}` : ""}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-xs text-muted">No orders yet.</p>}
        </section>

        <section className="rounded-2xl border border-black/10 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Needs restocking</h2>
            <Link href="/seller/products" className="text-[11px] text-brand underline">Manage products</Link>
          </div>
          {lowStock.length ? (
            <ul className="mt-4 divide-y divide-black/10 text-xs">
              {lowStock.slice(0, 5).map((product) => (
                <li key={product.id} className="flex items-center justify-between gap-3 py-3">
                  <Link href={`/seller/products/${product.id}`} className="font-semibold hover:text-brand">{product.name}</Link>
                  <span className={product.totalQuantity === 0 ? "text-red-600" : "text-amber-700"}>{product.totalQuantity} left</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-xs text-muted">Every product has healthy stock.</p>}
        </section>
      </div>

      <section className="rounded-2xl bg-surface p-6">
        <h2 className="text-sm font-bold">Store profile</h2>
        <p className="mt-2 text-xs text-muted">
          {seller?.shopName || "Devicetechmart"} {seller?.doorNumber ? `· Store ${seller.doorNumber}` : "· Add your store number so customers can find you."}
        </p>
        <p className="mt-1 text-xs text-muted">
          Customer credits: {seller?.creditValue ? `${money(seller.creditValue)} off per credit after ${CREDIT_REDEMPTION_THRESHOLD} saved` : "not accepted at checkout"}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/seller/products/new" className="rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">Add a product</Link>
          <Link href="/seller/profile" className="rounded-full border border-ink px-6 py-2.5 text-xs font-semibold hover:bg-ink hover:text-white">Edit store profile</Link>
        </div>
      </section>
    </div>
  );
}
