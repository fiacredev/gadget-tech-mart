"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AccountShell from "../../../components/AccountShell";
import CheckoutStatusBadge from "../../../components/CheckoutStatusBadge";
import OrderStatusBadge from "../../../components/OrderStatusBadge";
import PaymentStatusBadge from "../../../components/PaymentStatusBadge";
import { useAuth } from "../../../lib/Auth";
import {
  ApiError,
  deliveryFeeForOrder,
  money,
  sellerApi,
  sellerTransitionsFor,
  type Checkout,
  type Order,
  type OrderStatus,
} from "../../../lib/api";

const actionLabel = (next: Exclude<OrderStatus, "pending">, fulfilment: Order["fulfilment"]) => {
  if (next === "confirmed") return "Confirm this order";
  if (next === "ready") return fulfilment === "pickup" ? "Mark ready for pickup" : "Mark ready for collection";
  if (next === "collected") return "Hand to delivery";
  if (next === "completed") return fulfilment === "pickup" ? "Mark picked up" : "Mark delivered";
  return "Cancel order";
};

export default function SellerCheckoutDetailPage({ params }: { params: Promise<{ reference: string }> }) {
  return (
    <AccountShell role="seller" title="Delivery" active="/seller/checkouts">
      <SellerCheckoutDetail params={params} />
    </AccountShell>
  );
}

function SellerCheckoutDetail({ params }: { params: Promise<{ reference: string }> }) {
  const { ready, seller } = useAuth();
  const [reference, setReference] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [acting, setActing] = useState<string | null>(null);

  useEffect(() => {
    params.then((value) => setReference(value.reference));
  }, [params]);

  const load = useCallback(async (quiet = false) => {
    if (!reference) return;
    if (quiet) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      setCheckout(await sellerApi.getCheckout(reference));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load this delivery.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [reference]);

  useEffect(() => {
    if (!ready || !seller || !reference) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [ready, seller, reference, load]);

  async function move(order: Order, next: Exclude<OrderStatus, "pending">) {
    if (next === "cancelled" && !window.confirm(`Cancel order ${checkout?.reference}? Stock will be released.`)) return;
    setActing(order.id);
    setError(null);
    try {
      await sellerApi.updateOrderStatus(order.id, next);
      await load(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update this order.");
    } finally {
      setActing(null);
    }
  }

  if (loading) return <div className="h-96 animate-pulse rounded-2xl bg-surface" />;
  if (!checkout) {
    return (
      <div className="max-w-md rounded-2xl bg-surface p-6 text-xs">
        <p className="font-semibold">{error ?? "Delivery not found."}</p>
        <Link href="/seller/checkouts" className="mt-3 inline-block text-brand underline">Back to deliveries</Link>
      </div>
    );
  }

  const myOrder = checkout.orders.find((order) => order.id === checkout.myOrderId)
    ?? checkout.orders.find((order) => order.seller?.id === seller?.id)
    ?? null;
  const activeOrders = checkout.orders.filter((order) => order.status !== "cancelled");
  const transitions = myOrder ? sellerTransitionsFor(myOrder.fulfilment)[myOrder.status] : [];

  return (
    <div className="space-y-5">
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-[11px] text-red-600">{error}</p>}
        <section className="rounded-2xl border border-black/10 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Delivery {checkout.reference}</h2>
              <p className="mt-1 text-[11px] text-muted">
                {new Date(checkout.createdAt).toLocaleString()} ·{" "}
                {checkout.itemCount} item{checkout.itemCount > 1 ? "s" : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <PaymentStatusBadge status={checkout.paymentStatus} />
              <CheckoutStatusBadge status={checkout.status} />
              <button onClick={() => load(true)} disabled={refreshing}
                className="rounded-full border border-black/15 px-4 py-2 text-[11px] font-semibold hover:border-brand hover:text-brand disabled:opacity-50">
                {refreshing ? "Refreshing…" : "Refresh"}
              </button>
            </div>
          </div>

          <p className="mt-3 rounded-xl bg-surface p-3 text-[11px] text-muted">
            {checkout.fulfilment === "delivery"
              ? `This order is delivered to the customer once. The delivery fee (${checkout.deliveryFee ? money(checkout.deliveryFee) : "free"}) is charged once for the checkout.`
              : "The customer collects this order directly from Devicetechmart."}
          </p>

          <p className="mt-2 rounded-xl bg-surface p-3 text-[11px] text-muted">
            {checkout.paymentStatus === "paid"
              ? "The customer's payment is complete. You can prepare this order."
              : checkout.paymentStatus === "processing"
                ? "The payment provider is still confirming the customer's payment."
                : checkout.paymentStatus === "partially_refunded" || checkout.paymentStatus === "refunded"
                  ? `The customer has been refunded ${money((checkout.amountRefundedMinor ?? 0) / 100)} of this checkout.`
                  : "The customer's payment is not complete yet. The order is reserved but not paid."}
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-surface p-3 text-xs">
              <p className="text-[11px] text-muted">Store ready</p>
              <p className="mt-1 text-lg font-bold">{checkout.readyCount} / {checkout.activeCount}</p>
            </div>
            <div className="rounded-xl bg-surface p-3 text-xs">
              <p className="text-[11px] text-muted">Collected</p>
              <p className="mt-1 text-lg font-bold">{checkout.collectedCount} / {checkout.activeCount}</p>
            </div>
            <div className="rounded-xl bg-surface p-3 text-xs">
              <p className="text-[11px] text-muted">Customer total</p>
              <p className="mt-1 text-lg font-bold">{money(checkout.total)}</p>
            </div>
          </div>
        </section>

        {myOrder && (
          <section className="rounded-2xl border border-brand/30 bg-brand/5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold">Order {myOrder.orderNumber}</h2>
                <p className="mt-1 text-[11px] text-muted">
                  {myOrder.items.length} item{myOrder.items.length > 1 ? "s" : ""} · subtotal {money(myOrder.subtotal)}
                </p>
              </div>
              <OrderStatusBadge status={myOrder.status} />
            </div>
            <ul className="mt-3 space-y-1 text-xs text-muted">
              {myOrder.items.map((item) => (
                <li key={`${item.productId}-${item.size}`}>{item.quantity} × {item.name} (option {item.size})</li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              {transitions.map((next) => (
                <button key={next} onClick={() => move(myOrder, next)} disabled={acting === myOrder.id}
                  className={`rounded-full px-5 py-2 text-[11px] font-semibold disabled:opacity-50 ${next === "cancelled" ? "border border-red-300 text-red-600 hover:bg-red-50" : "bg-brand text-white hover:bg-brand-dark"}`}>
                  {acting === myOrder.id ? "Updating…" : actionLabel(next, myOrder.fulfilment)}
                </button>
              ))}
              {transitions.length === 0 && <span className="py-2 text-[11px] text-muted">This order is complete.</span>}
            </div>
            <p className="mt-3 text-[11px] text-muted">
              Mark ready when the item is packed. For delivery, hand it over once the courier is collecting, then mark it delivered when the customer receives it.
            </p>
          </section>
        )}

        <section className="rounded-2xl border border-black/10 p-5">
          <h2 className="text-sm font-bold">Order in this checkout</h2>
          <ul className="mt-3 divide-y divide-black/10">
            {checkout.orders.map((order) => {
              const delivery = deliveryFeeForOrder(checkout, order.id);
              const deliveryIncluded = checkout.fulfilment === "delivery" && checkout.deliveryFee > 0 && !delivery;
              return (
                <li key={order.id} className="py-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">
                        {order.seller?.name ?? "Devicetechmart"}
                        {order.seller?.doorNumber ? <span className="ml-2 font-normal text-muted">Store {order.seller.doorNumber}</span> : null}
                      </p>
                      <p className="mt-1 text-[11px] text-muted">Order {order.orderNumber} · {money(order.total + delivery)}</p>
                      {order.creditDiscount > 0 && (
                        <p className="mt-1 text-[10px] text-green-700">Customer used {order.creditsRedeemed} credit{order.creditsRedeemed === 1 ? "" : "s"} (−{money(order.creditDiscount)})</p>
                      )}
                      {delivery > 0 && (
                        <p className="mt-1 text-[10px] font-semibold text-brand-dark">
                          + {money(delivery)} delivery
                        </p>
                      )}
                      {deliveryIncluded && (
                        <p className="mt-1 text-[10px] text-green-700">Delivery included</p>
                      )}
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <ul className="mt-2 space-y-1 text-[11px] text-muted">
                    {order.items.map((item) => (
                      <li key={`${item.productId}-${item.size}`}>{item.quantity} × {item.name} (option {item.size})</li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
          {activeOrders.length === 0 && <p className="mt-3 text-xs text-muted">This checkout has been cancelled.</p>}
        </section>

        <section className="rounded-2xl border border-black/10 p-5 text-xs">
          <h2 className="text-sm font-bold">Customer and delivery</h2>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <p><span className="text-muted">Name:</span> {checkout.contact.name}</p>
            <p><span className="text-muted">Phone:</span> {checkout.contact.phone}</p>
            {checkout.contact.email && <p className="sm:col-span-2"><span className="text-muted">Email:</span> {checkout.contact.email}</p>}
            {checkout.deliveryAddress && (
              <p className="sm:col-span-2">
                <span className="text-muted">Address:</span> {checkout.deliveryAddress.line1}, {checkout.deliveryAddress.city}
                {checkout.deliveryAddress.notes ? ` · ${checkout.deliveryAddress.notes}` : ""}
              </p>
            )}
          </div>
        </section>

      <div className="text-center">
        <Link href="/seller/checkouts" className="text-[11px] font-semibold text-brand underline">All deliveries</Link>
      </div>
    </div>
  );
}
