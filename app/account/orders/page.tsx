"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AccountShell from "../../components/AccountShell";
import CheckoutStatusBadge from "../../components/CheckoutStatusBadge";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import PaymentStatusBadge from "../../components/PaymentStatusBadge";
import { useAuth } from "../../lib/Auth";
import {
  ApiError,
  checkoutStatusLabel,
  customerApi,
  money,
  type Checkout,
  type CheckoutStatus,
} from "../../lib/api";

const filters: (CheckoutStatus | "all")[] = [
  "all",
  "pending",
  "collecting",
  "ready_for_collection",
  "out_for_delivery",
  "completed",
  "cancelled",
];

export default function OrdersPage() {
  return (
    <AccountShell role="customer" title="My orders" active="/account/orders">
      <CustomerOrders />
    </AccountShell>
  );
}

function CustomerOrders() {
  const { ready, customer } = useAuth();
  const [checkouts, setCheckouts] = useState<Checkout[]>([]);
  const [status, setStatus] = useState<CheckoutStatus | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [acting, setActing] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    customerApi.listCheckouts({ status: status === "all" ? undefined : status, limit: 50 })
      .then((data) => setCheckouts(data.checkouts))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load orders."))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    if (!ready || !customer) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [ready, customer, load]);

  async function cancel(checkout: Checkout) {
    if (!window.confirm(`Cancel checkout ${checkout.reference}? All reserved items will be released.`)) return;
    setActing(checkout.reference);
    setError(null);
    try {
      const updated = await customerApi.cancelCheckout(checkout.reference);
      setCheckouts((current) => current.map((item) => (item.reference === updated.reference ? updated : item)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not cancel this checkout.");
    } finally {
      setActing(null);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2 text-xs">
        {filters.map((value) => (
          <button key={value} onClick={() => setStatus(value)}
            className={`rounded-full px-4 py-2 transition-colors ${status === value ? "bg-brand text-white" : "bg-surface hover:bg-brand/10"}`}>
            {value === "all" ? "All orders" : checkoutStatusLabel[value]}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</p>}

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }, (_, i) => <div key={i} className="h-40 animate-pulse rounded-2xl bg-surface" />)}</div>
      ) : checkouts.length ? (
        <ul className="space-y-4">
          {checkouts.map((checkout) => (
            <li key={checkout.reference} className="rounded-2xl border border-black/10 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">Checkout {checkout.reference}</p>
                  <p className="mt-1 text-[11px] text-muted">
                    {new Date(checkout.createdAt).toLocaleDateString()} ·{" "}
                    {checkout.itemCount} item{checkout.itemCount > 1 ? "s" : ""} ·{" "}
                    {checkout.fulfilment === "pickup" ? "Pickup" : "One delivery"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <PaymentStatusBadge status={checkout.paymentStatus} />
                  <CheckoutStatusBadge status={checkout.status} />
                  <p className="text-sm font-semibold">{money(checkout.total)}</p>
                </div>
              </div>

              <ul className="mt-4 divide-y divide-black/10 rounded-xl bg-surface text-xs">
                {checkout.orders.map((order) => (
                  <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                    <div>
                      <p className="font-semibold">{order.seller?.name ?? "Devicetechmart"}</p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {order.items.length} item{order.items.length > 1 ? "s" : ""} · {money(order.total)}
                        {order.creditDiscount > 0 ? ` · ${order.creditsRedeemed} credit${order.creditsRedeemed === 1 ? "" : "s"} applied` : ""}
                      </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px]">
                <Link href={`/account/orders/${checkout.reference}`} className="font-semibold text-brand underline">View details</Link>
                {(checkout.paymentStatus === "unpaid" || checkout.paymentStatus === "failed") && checkout.status !== "cancelled" && (
                  <Link href={`/checkout?ref=${encodeURIComponent(checkout.reference)}`} className="font-semibold text-brand underline">
                    Pay now
                  </Link>
                )}
                {checkout.paymentStatus === "processing" && (
                  <Link href={`/checkout?ref=${encodeURIComponent(checkout.reference)}`} className="font-semibold text-blue-700 underline">
                    Check payment
                  </Link>
                )}
                <span className="text-muted">
                  {checkout.fulfilment === "delivery"
                    ? `Delivery ${checkout.deliveryFee ? money(checkout.deliveryFee) : "free"}`
                    : "Free pickup at Devicetechmart"}
                </span>
                {checkout.status === "pending" && (
                  <button onClick={() => cancel(checkout)} disabled={acting === checkout.reference} className="ml-auto text-red-600 underline disabled:opacity-50">
                    {acting === checkout.reference ? "Cancelling…" : "Cancel checkout"}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl bg-surface p-10 text-center">
          <p className="text-sm text-muted">No orders in this view.</p>
          <Link href="/collection" className="mt-4 inline-block rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">Browse gadgets</Link>
        </div>
      )}
    </div>
  );
}
