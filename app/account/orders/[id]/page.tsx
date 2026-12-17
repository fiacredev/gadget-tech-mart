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
  customerApi,
  deliveryFeeForOrder,
  formatMinor,
  isMobileMoneyPayment,
  mobileMoneyLabel,
  money,
  paymentsApi,
  providerLabel,
  type Checkout,
  type Order,
  type Payment,
} from "../../../lib/api";

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <AccountShell role="customer" title="Order details" active="/account/orders">
      <OrderDetail params={params} />
    </AccountShell>
  );
}

function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { ready, customer } = useAuth();
  const [id, setId] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  // Older single-shop orders have no checkout group; keep them viewable.
  const [legacyOrder, setLegacyOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<string | null>(null);

  const loadPayment = useCallback(async (reference: string) => {
    try {
      const result = await paymentsApi.get(reference);
      setPayment(result.payment);
    } catch {
      // No card payment has been started for this checkout yet.
      setPayment(null);
    }
  }, []);

  useEffect(() => {
    params.then((value) => setId(value.id));
  }, [params]);

  useEffect(() => {
    if (!ready || !customer || !id) return;
    let cancelled = false;

    customerApi.getCheckout(id)
      .then((value) => {
        if (cancelled) return;
        setCheckout(value);
        void loadPayment(value.reference);
      })
      .catch(async (err: unknown) => {
        if (err instanceof ApiError && err.status === 404) {
          try {
            const order = await customerApi.getOrder(id);
            if (!cancelled) setLegacyOrder(order);
            return;
          } catch (fallbackErr) {
            if (!cancelled) setError(fallbackErr instanceof Error ? fallbackErr.message : "Could not load this order.");
            return;
          }
        }
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not load this order.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [ready, customer, id, loadPayment]);

  async function reloadCheckout(reference: string) {
    const updated = await customerApi.getCheckout(reference);
    setCheckout(updated);
    await loadPayment(reference);
  }

  async function cancelCheckout() {
    if (!checkout || !window.confirm(`Cancel checkout ${checkout.reference}? All reserved items will be released.`)) return;
    setCancelling(checkout.reference);
    setError(null);
    try {
      const updated = await customerApi.cancelCheckout(checkout.reference);
      setCheckout(updated);
      await loadPayment(updated.reference);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not cancel this checkout.");
    } finally {
      setCancelling(null);
    }
  }

  async function cancelShopOrder(order: Order) {
    if (!checkout || !window.confirm("Cancel this order? Reserved stock will be released.")) return;
    setCancelling(order.id);
    setError(null);
    try {
      await customerApi.cancelOrder(order.id);
      await reloadCheckout(checkout.reference);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not cancel this order.");
    } finally {
      setCancelling(null);
    }
  }

  async function cancelLegacy() {
    if (!legacyOrder || !window.confirm(`Cancel order ${legacyOrder.orderNumber}?`)) return;
    setCancelling(legacyOrder.id);
    setError(null);
    try {
      setLegacyOrder(await customerApi.cancelOrder(legacyOrder.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not cancel this order.");
    } finally {
      setCancelling(null);
    }
  }

  if (loading) return <div className="h-72 animate-pulse rounded-2xl bg-surface" />;
  if (!checkout && !legacyOrder) return <p className="rounded-xl bg-red-50 p-4 text-xs text-red-600">{error ?? "Order not found."}</p>;

  if (legacyOrder) {
    return (
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <section className="rounded-2xl border border-black/10 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold">Order {legacyOrder.orderNumber}</h2>
                <p className="mt-1 text-[11px] text-muted">Placed {new Date(legacyOrder.createdAt).toLocaleString()}</p>
              </div>
              <OrderStatusBadge status={legacyOrder.status} />
            </div>
            <ul className="mt-5 divide-y divide-black/10">
              {legacyOrder.items.map((item) => (
                <li key={`${item.productId}-${item.size}`} className="flex justify-between gap-4 py-3 text-xs">
                  <div>
                    <p className="font-semibold">{item.name}</p>
                    <p className="mt-0.5 text-[11px] text-muted">Option {item.size} · Qty {item.quantity}</p>
                  </div>
                  <p className="font-semibold">{money(item.unitPrice * item.quantity)}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-black/10 p-5 text-xs">
            <h2 className="text-sm font-bold">Contact</h2>
            <p className="mt-2">{legacyOrder.contact.name}</p>
            <p className="text-muted">{legacyOrder.contact.phone}</p>
            {legacyOrder.contact.email && <p className="text-muted">{legacyOrder.contact.email}</p>}
            <h2 className="mt-5 text-sm font-bold">Fulfilment</h2>
            <p className="mt-2">{legacyOrder.fulfilment === "pickup" ? "Pick up from GadgetBazar" : "Delivery"}</p>
            {legacyOrder.deliveryAddress && (
              <p className="mt-1 text-muted">
                {legacyOrder.deliveryAddress.line1}, {legacyOrder.deliveryAddress.city}
                {legacyOrder.deliveryAddress.notes ? ` · ${legacyOrder.deliveryAddress.notes}` : ""}
              </p>
            )}
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-2xl bg-surface p-6 text-xs">
          <div>
            <h2 className="text-sm font-bold">Store</h2>
            <p className="mt-2">{legacyOrder.seller?.name ?? "GadgetBazar"}</p>
            {legacyOrder.seller?.doorNumber && <p className="text-muted">Store {legacyOrder.seller.doorNumber}</p>}
          </div>
          <dl className="space-y-2 border-t border-black/10 pt-4">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{money(legacyOrder.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{legacyOrder.deliveryFee ? money(legacyOrder.deliveryFee) : "Free"}</dd></div>
            <div className="flex justify-between border-t border-black/10 pt-2 text-sm font-bold"><dt>Total</dt><dd>{money(legacyOrder.total)}</dd></div>
          </dl>
          {legacyOrder.status === "pending" && (
            <button onClick={cancelLegacy} disabled={cancelling === legacyOrder.id} className="w-full rounded-full border border-red-500 py-2.5 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50">
              {cancelling === legacyOrder.id ? "Cancelling…" : "Cancel order"}
            </button>
          )}
          {error && <p role="alert" className="text-red-600">{error}</p>}
          <Link href="/account/orders" className="block text-center text-brand underline">Back to orders</Link>
        </aside>
      </div>
    );
  }

  if (!checkout) return null;

  const paymentNeedsAction = Boolean(
    payment && ["requires_payment_method", "requires_confirmation", "requires_action", "canceled", "failed"].includes(payment.status),
  );
  const canPay =
    checkout.status !== "cancelled" &&
    !["paid", "partially_refunded", "refunded"].includes(checkout.paymentStatus) &&
    (checkout.paymentStatus === "unpaid" || checkout.paymentStatus === "failed" || paymentNeedsAction);
  const provider = providerLabel(payment?.provider);
  const isMobileMoney = isMobileMoneyPayment(payment);
  const refundTarget = isMobileMoney ? "Mobile Money wallet" : "card";
  const methodLabel = (() => {
    if (!payment) return null;
    if (isMobileMoneyPayment(payment)) return mobileMoneyLabel(payment);
    const brand = payment.paymentMethod?.brand;
    const last4 = payment.paymentMethod?.last4;
    if (!brand && !last4) return null;
    const name = brand ? brand.charAt(0).toUpperCase() + brand.slice(1) : "Card";
    return last4 ? `${name} •••• ${last4}` : name;
  })();
  const chargedAmount =
    payment?.providerCurrency &&
    payment.providerCurrency.toUpperCase() !== payment.currency.toUpperCase()
      ? formatMinor(payment.providerAmountMinor, payment.providerCurrency)
      : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        <section className="rounded-2xl border border-black/10 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold">Checkout {checkout.reference}</h2>
              <p className="mt-1 text-[11px] text-muted">
                Placed {new Date(checkout.createdAt).toLocaleString()} ·{" "}
                {checkout.itemCount} item{checkout.itemCount > 1 ? "s" : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <PaymentStatusBadge status={checkout.paymentStatus} />
              <CheckoutStatusBadge status={checkout.status} />
            </div>
          </div>
          <p className="mt-3 rounded-xl bg-surface p-3 text-[11px] text-muted">
            {checkout.fulfilment === "delivery"
              ? "Your items are collected from GadgetBazar and delivered together for a single delivery fee."
              : "Your items are free to collect from GadgetBazar at the store number shown below."}
          </p>
          <div className="mt-4 grid gap-2 text-[11px] sm:grid-cols-3">
            <div className="rounded-lg bg-surface p-3">
              <p className="text-muted">Store ready</p>
              <p className="mt-1 font-semibold">{checkout.readyCount} / {checkout.activeCount}</p>
            </div>
            <div className="rounded-lg bg-surface p-3">
              <p className="text-muted">Collected</p>
              <p className="mt-1 font-semibold">{checkout.collectedCount} / {checkout.activeCount}</p>
            </div>
            <div className="rounded-lg bg-surface p-3">
              <p className="text-muted">Delivery fee</p>
              <p className="mt-1 font-semibold">{checkout.deliveryFee ? money(checkout.deliveryFee) : "Free"}</p>
            </div>
          </div>
        </section>

        {checkout.orders.map((order) => {
          const delivery = deliveryFeeForOrder(checkout, order.id);
          const deliveryIncluded = checkout.fulfilment === "delivery" && checkout.deliveryFee > 0 && !delivery;
          return (
            <section key={order.id} className="rounded-2xl border border-black/10 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold">
                    {order.seller?.name ?? "GadgetBazar"}
                    {order.seller?.doorNumber ? <span className="ml-2 font-normal text-muted">Store {order.seller.doorNumber}</span> : null}
                  </h2>
                  <p className="mt-1 text-[11px] text-muted">Order {order.orderNumber}</p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
              <ul className="mt-4 divide-y divide-black/10">
                {order.items.map((item) => (
                  <li key={`${item.productId}-${item.size}`} className="flex justify-between gap-4 py-3 text-xs">
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted">Option {item.size} · Qty {item.quantity}</p>
                    </div>
                    <p className="font-semibold">{money(item.unitPrice * item.quantity)}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px]">
                <span className="text-muted">Order total {money(order.total + delivery)}</span>
                {order.creditDiscount > 0 && (
                  <span className="text-green-700">Includes {order.creditsRedeemed} promo credit{order.creditsRedeemed === 1 ? "" : "s"} (−{money(order.creditDiscount)})</span>
                )}
                {delivery > 0 && (
                  <span className="font-semibold text-brand-dark">+ {money(delivery)} delivery</span>
                )}
                {deliveryIncluded && <span className="text-green-700">Delivery included</span>}
                {order.status === "pending" && (
                  <button onClick={() => cancelShopOrder(order)} disabled={cancelling === order.id} className="ml-auto text-red-600 underline disabled:opacity-50">
                    {cancelling === order.id ? "Cancelling…" : "Cancel this order"}
                  </button>
                )}
              </div>
            </section>
          );
        })}

        <section className="rounded-2xl border border-black/10 p-5 text-xs">
          <h2 className="text-sm font-bold">Contact</h2>
          <p className="mt-2">{checkout.contact.name}</p>
          <p className="text-muted">{checkout.contact.phone}</p>
          {checkout.contact.email && <p className="text-muted">{checkout.contact.email}</p>}
          <h2 className="mt-5 text-sm font-bold">Fulfilment</h2>
          <p className="mt-2">{checkout.fulfilment === "pickup" ? "Pick up from GadgetBazar" : "One delivery"}</p>
          {checkout.deliveryAddress && (
            <p className="mt-1 text-muted">
              {checkout.deliveryAddress.line1}, {checkout.deliveryAddress.city}
              {checkout.deliveryAddress.notes ? ` · ${checkout.deliveryAddress.notes}` : ""}
            </p>
          )}
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-2xl bg-surface p-6 text-xs">
        <div>
          <h2 className="text-sm font-bold">Store</h2>
          <ul className="mt-2 space-y-1">
            {checkout.shops.map((shop) => (
              <li key={shop.id} className="flex justify-between gap-2">
                <span>{shop.name}</span>
                <span className="text-muted">{shop.doorNumber ? `Store ${shop.doorNumber}` : ""}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t border-black/10 pt-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold">Payment</h2>
            <PaymentStatusBadge status={checkout.paymentStatus} />
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            {paymentNeedsAction
              ? `This ${isMobileMoney ? "Mobile Money" : "card"} payment still needs your confirmation (for example a mobile prompt or a 3-D Secure check). Complete it to send the order to GadgetBazar.`
              : checkout.paymentStatus === "paid"
                ? `Paid in full with ${provider}. GadgetBazar can prepare your items.`
                : checkout.paymentStatus === "processing"
                  ? isMobileMoney
                    ? `${provider} is waiting for you to approve the Mobile Money request on your phone. This page will update when it finishes.`
                    : `${provider} is confirming this card payment. This page will update when it finishes.`
                  : checkout.paymentStatus === "failed"
                    ? "The payment did not go through. You can try again with the same method or choose another one."
                    : checkout.paymentStatus === "partially_refunded"
                      ? `Part of this payment has been refunded to your ${refundTarget}.`
                      : checkout.paymentStatus === "refunded"
                        ? "This payment has been refunded in full."
                        : "This checkout is not paid yet. Complete payment to send your order to GadgetBazar."}
          </p>
          {methodLabel && <p className="mt-2 text-[11px] text-muted">{methodLabel}</p>}
          {chargedAmount && (
            <p className="mt-1 text-[11px] text-muted">
              Charged <span className="font-semibold text-ink">{chargedAmount}</span> by {provider}
            </p>
          )}
          {checkout.paidAt && (
            <p className="mt-1 text-[11px] text-muted">Paid {new Date(checkout.paidAt).toLocaleString()}</p>
          )}
          {(checkout.amountRefundedMinor ?? 0) > 0 && (
            <p className="mt-1 text-[11px] text-orange-700">
              Refunded {money((checkout.amountRefundedMinor ?? 0) / 100)}
              {checkout.refundedAt ? ` on ${new Date(checkout.refundedAt).toLocaleDateString()}` : ""}
            </p>
          )}
          {payment?.receiptUrl && (
            <a href={payment.receiptUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[11px] font-semibold text-brand underline">
              View receipt
            </a>
          )}
          {canPay && (
            <Link
              href={`${payment?.method === "card" ? "/checkout/card" : "/checkout"}?ref=${encodeURIComponent(checkout.reference)}`}
              className="mt-3 block rounded-full bg-brand py-2.5 text-center font-semibold text-white hover:bg-brand-dark"
            >
              {checkout.paymentStatus === "failed" || paymentNeedsAction ? "Complete payment" : "Pay now"}
            </Link>
          )}
        </div>

        <dl className="space-y-2 border-t border-black/10 pt-4">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{money(checkout.subtotal)}</dd></div>
          {checkout.creditDiscount > 0 && (
            <div className="flex justify-between text-green-700">
              <dt>Promo credits ({checkout.creditsRedeemed})</dt>
              <dd>−{money(checkout.creditDiscount)}</dd>
            </div>
          )}
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{checkout.deliveryFee ? money(checkout.deliveryFee) : "Free"}</dd></div>
          <div className="flex justify-between border-t border-black/10 pt-2 text-sm font-bold"><dt>Total</dt><dd>{money(checkout.total)}</dd></div>
        </dl>
        {checkout.status === "pending" && (
          <button onClick={cancelCheckout} disabled={cancelling === checkout.reference} className="w-full rounded-full border border-red-500 py-2.5 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50">
            {cancelling === checkout.reference ? "Cancelling…" : "Cancel checkout"}
          </button>
        )}
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <Link href="/account/orders" className="block text-center text-brand underline">Back to orders</Link>
      </aside>
    </div>
  );
}
