"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AccountShell from "../../components/AccountShell";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import PaymentStatusBadge from "../../components/PaymentStatusBadge";
import { useAuth } from "../../lib/Auth";
import { ApiError, money, orderSaleTotal, sellerApi, sellerTransitionsFor, statusLabel, type Order, type OrderStatus } from "../../lib/api";

const filters: (OrderStatus | "all")[] = ["all", "pending", "confirmed", "ready", "collected", "completed", "cancelled"];

const actionLabel = (next: Exclude<OrderStatus, "pending">, fulfilment: Order["fulfilment"]) => {
  if (next === "confirmed") return "Confirm";
  if (next === "ready") return fulfilment === "pickup" ? "Mark ready for pickup" : "Mark ready for collection";
  if (next === "collected") return "Hand to delivery";
  if (next === "completed") return fulfilment === "pickup" ? "Mark picked up" : "Mark delivered";
  return "Cancel";
};

export default function SellerOrdersPage() {
  return (
    <AccountShell role="seller" title="Orders" active="/seller/orders">
      <SellerOrders />
    </AccountShell>
  );
}

function SellerOrders() {
  const { ready, seller } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState<OrderStatus | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [acting, setActing] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    sellerApi.listOrders({ status: status === "all" ? undefined : status, limit: 50 })
      .then((data) => setOrders(data.orders))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load orders."))
      .finally(() => setLoading(false));
  }, [status]);

  useEffect(() => {
    if (!ready || !seller) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [ready, seller, load]);

  async function move(order: Order, next: Exclude<OrderStatus, "pending">) {
    if (next === "cancelled" && !window.confirm(`Cancel order ${order.orderNumber}? Stock will be released.`)) return;
    setActing(order.id);
    setError(null);
    try {
      const updated = await sellerApi.updateOrderStatus(order.id, next);
      setOrders((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update this order.");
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
            {value === "all" ? "All orders" : statusLabel[value]}
          </button>
        ))}
      </div>

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</p>}

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 3 }, (_, i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-surface" />)}</div>
      ) : orders.length ? (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="rounded-2xl border border-black/10 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-bold">Order {order.orderNumber}</p>
                  <p className="mt-1 text-[11px] text-muted">
                    {new Date(order.createdAt).toLocaleString()} · {order.fulfilment === "pickup" ? "Pickup" : "Delivery"}
                  </p>
                  {order.checkout && (
                    <Link href={`/seller/checkouts/${order.checkout.reference}`} className="mt-1 inline-block text-[11px] font-semibold text-brand underline">
                      Delivery details {order.checkout.reference}
                    </Link>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {order.checkout?.paymentStatus && <PaymentStatusBadge status={order.checkout.paymentStatus} />}
                  <OrderStatusBadge status={order.status} />
                  <p className="text-sm font-semibold">{money(orderSaleTotal(order))}</p>
                </div>
              </div>

              <ul className="mt-4 space-y-1 text-xs text-muted">
                {order.items.map((item) => (
                  <li key={`${item.productId}-${item.size}`}>{item.quantity} × {item.name} (option {item.size})</li>
                ))}
              </ul>

              <div className="mt-4 grid gap-2 rounded-xl bg-surface p-4 text-[11px] sm:grid-cols-2">
                <p><span className="text-muted">Customer:</span> {order.contact.name}</p>
                <p><span className="text-muted">Phone:</span> {order.contact.phone}</p>
                {order.contact.email && <p><span className="text-muted">Email:</span> {order.contact.email}</p>}
                {order.deliveryAddress && (
                  <p className="sm:col-span-2">
                    <span className="text-muted">Address:</span> {order.deliveryAddress.line1}, {order.deliveryAddress.city}
                    {order.deliveryAddress.notes ? ` · ${order.deliveryAddress.notes}` : ""}
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px]">
                <span className="text-muted">
                  Subtotal {money(order.subtotal)}
                  {order.creditDiscount > 0 ? ` · Credits −${money(order.creditDiscount)}` : ""}
                  {order.checkout
                    ? order.checkout.mergedDeliveryFee
                      ? ` · Delivery ${money(order.checkout.mergedDeliveryFee)}`
                      : " · Delivery included in the checkout"
                    : ` · Delivery ${order.deliveryFee ? money(order.deliveryFee) : "Free"}`}
                </span>
                {(order.checkout?.paymentStatus === "unpaid" || order.checkout?.paymentStatus === "failed") && (
                  <span className="font-semibold text-amber-700">Payment not completed</span>
                )}
                {order.checkout?.paymentStatus === "processing" && (
                  <span className="font-semibold text-blue-700">Payment processing</span>
                )}
                <div className="ml-auto flex flex-wrap gap-2">
                  {sellerTransitionsFor(order.fulfilment)[order.status].map((next) => (
                    <button key={next} onClick={() => move(order, next)} disabled={acting === order.id}
                      className={`rounded-full px-4 py-2 font-semibold disabled:opacity-50 ${next === "cancelled" ? "border border-red-300 text-red-600 hover:bg-red-50" : "bg-brand text-white hover:bg-brand-dark"}`}>
                      {acting === order.id ? "Updating…" : actionLabel(next, order.fulfilment)}
                    </button>
                  ))}
                  {sellerTransitionsFor(order.fulfilment)[order.status].length === 0 && <span className="py-2 text-muted">No further actions.</span>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl bg-surface p-10 text-center text-sm text-muted">No orders in this view.</div>
      )}
    </div>
  );
}
