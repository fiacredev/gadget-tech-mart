"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AccountShell from "../../components/AccountShell";
import CheckoutStatusBadge from "../../components/CheckoutStatusBadge";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import PaymentStatusBadge from "../../components/PaymentStatusBadge";
import { useAuth } from "../../lib/Auth";
import {
  checkoutStatusLabel,
  money,
  sellerApi,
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

export default function SellerCheckoutsPage() {
  return (
    <AccountShell role="seller" title="Deliveries" active="/seller/checkouts">
      <SellerCheckouts />
    </AccountShell>
  );
}

function SellerCheckouts() {
  const { ready, seller } = useAuth();
  const [checkouts, setCheckouts] = useState<Checkout[]>([]);
  const [status, setStatus] = useState<CheckoutStatus | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    sellerApi.listCheckouts({ status: status === "all" ? undefined : status, limit: 50 })
      .then((data) => setCheckouts(data.checkouts))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load deliveries."))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    if (!ready || !seller) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [ready, seller, load]);

  return (
    <div>
      <p className="mb-5 max-w-2xl text-xs text-muted">
        Every paid Devicetechmart checkout appears here with its delivery or pickup details.
      </p>

      <div className="mb-6 flex flex-wrap gap-2 text-xs">
        {filters.map((value) => (
          <button key={value} onClick={() => setStatus(value)}
            className={`rounded-full px-4 py-2 transition-colors ${status === value ? "bg-brand text-white" : "bg-surface hover:bg-brand/10"}`}>
            {value === "all" ? "All deliveries" : checkoutStatusLabel[value]}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</p>}

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-surface" />)}</div>
      ) : checkouts.length ? (
        <ul className="space-y-4">
          {checkouts.map((checkout) => (
            <li key={checkout.reference} className="rounded-2xl border border-black/10 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">Checkout {checkout.reference}</p>
                  <p className="mt-1 text-[11px] text-muted">
                    {new Date(checkout.createdAt).toLocaleString()} ·{" "}
                    {checkout.itemCount} item{checkout.itemCount > 1 ? "s" : ""} ·{" "}
                    {checkout.fulfilment === "pickup" ? "Pickup" : "Delivery"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <PaymentStatusBadge status={checkout.paymentStatus} />
                  <CheckoutStatusBadge status={checkout.status} />
                  <p className="text-sm font-semibold">{money(checkout.total)}</p>
                </div>
              </div>

              <div className="mt-4 grid gap-2 text-[11px] sm:grid-cols-3">
                <div className="rounded-xl bg-surface p-3">
                  <p className="text-muted">Order status</p>
                  <p className="mt-1 font-semibold">
                    {checkout.myStatus ? <OrderStatusBadge status={checkout.myStatus} /> : "—"}
                  </p>
                </div>
                <div className="rounded-xl bg-surface p-3">
                  <p className="text-muted">Store ready</p>
                  <p className="mt-1 font-semibold">{checkout.readyCount} / {checkout.activeCount}</p>
                </div>
                <div className="rounded-xl bg-surface p-3">
                  <p className="text-muted">Items</p>
                  <p className="mt-1 font-semibold">{checkout.itemCount}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-[11px]">
                <span className="text-muted">
                  {checkout.fulfilment === "delivery"
                    ? `Delivery fee ${checkout.deliveryFee ? money(checkout.deliveryFee) : "free"} for this order`
                    : "Customer collects from Devicetechmart"}
                </span>
                {(checkout.paymentStatus === "unpaid" || checkout.paymentStatus === "failed") && (
                  <span className="font-semibold text-amber-700">Customer payment not completed</span>
                )}
                {checkout.paymentStatus === "processing" && (
                  <span className="font-semibold text-blue-700">Customer payment processing</span>
                )}
                <Link href={`/seller/checkouts/${checkout.reference}`} className="ml-auto rounded-full bg-brand px-5 py-2 font-semibold text-white hover:bg-brand-dark">
                  Open delivery
                </Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl bg-surface p-10 text-center text-sm text-muted">No deliveries in this view.</div>
      )}
    </div>
  );
}
