"use client";

import Link from "next/link";
import {
  deliveryFeeForOrder,
  formatMinor,
  isMobileMoneyPayment,
  mobileMoneyLabel,
  money,
  providerLabel,
  type Checkout,
  type Order,
  type Payment,
} from "../lib/api";
import { CheckIcon, ClockIcon, CreditCardIcon, LockIcon, ShieldIcon } from "./Icons";
import OrderStatusBadge from "./OrderStatusBadge";

type Mode = "paid" | "processing" | "pending" | "refunded";

function methodLabel(payment: Payment | null) {
  if (isMobileMoneyPayment(payment)) return mobileMoneyLabel(payment);
  const brand = payment?.paymentMethod?.brand;
  const last4 = payment?.paymentMethod?.last4;
  if (!brand && !last4) return null;
  const name = brand ? brand.charAt(0).toUpperCase() + brand.slice(1) : "Card";
  return last4 ? `${name} •••• ${last4}` : name;
}

export default function CheckoutConfirmation({
  checkout,
  orders,
  payment,
  mode,
  onCheckStatus,
  checking,
  error,
}: {
  checkout: Checkout | null;
  orders: Order[];
  payment: Payment | null;
  mode: Mode;
  onCheckStatus?: () => void;
  checking?: boolean;
  error?: string | null;
}) {
  const reference = checkout?.reference ?? orders[0]?.checkoutRef ?? "";
  const orderList = checkout?.orders ?? orders;
  const total = checkout?.total ?? orderList.reduce((sum, order) => sum + order.total, 0);
  const paid = mode === "paid";
  const isRefunded = mode === "refunded";
  const method = methodLabel(payment);
  const provider = providerLabel(payment?.provider);
  const isMobileMoney = isMobileMoneyPayment(payment);
  const refundTarget = isMobileMoney ? "Mobile Money wallet" : "card";
  // Provider amounts differ from the platform total when a card is charged in
  // USD for an international buyer (or Mobile Money in a different currency).
  const chargedAmount =
    payment?.providerCurrency &&
    payment.providerCurrency.toUpperCase() !== payment.currency.toUpperCase()
      ? formatMinor(payment.providerAmountMinor, payment.providerCurrency)
      : null;
  const refunded = payment?.amountRefundedMinor
    ? payment.amountRefunded
    : (checkout?.amountRefundedMinor ?? 0) / 100;
  const refundedAmount = isRefunded && !refunded ? total : refunded;

  return (
    <div className="mx-auto max-w-2xl">
      <section className="overflow-hidden rounded-3xl border border-black/10 bg-white shadow-[0_24px_80px_-48px_rgba(28,28,28,0.4)]">
        <div className={`h-1.5 ${paid ? "bg-gradient-to-r from-green-500 via-emerald-400 to-lime-300" : isRefunded ? "bg-gradient-to-r from-orange-400 via-amber-300 to-yellow-200" : "bg-gradient-to-r from-brand via-[#ffb37d] to-peach"}`} />
        <div className="p-6 text-center sm:p-9">
          <div
            className={`mx-auto flex size-16 items-center justify-center rounded-full ${
              paid ? "bg-green-100 text-green-700" : isRefunded ? "bg-orange-100 text-orange-700" : "bg-amber-100 text-amber-700"
            }`}
          >
            {paid ? <CheckIcon className="size-8" /> : isRefunded ? <CreditCardIcon className="size-8" /> : <ClockIcon className="size-8" />}
          </div>

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">
            {paid
              ? "Payment complete"
              : isRefunded
                ? "Payment refunded"
                : mode === "processing"
                  ? `${provider} is confirming`
                  : "Confirming with the store"}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {paid ? "Payment confirmed" : isRefunded ? "Payment refunded" : mode === "processing" ? "Payment processing" : "Payment received"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted">
            {paid
              ? "Your order is confirmed with Devicetechmart. We'll prepare your items and update the order as we go."
              : isRefunded
                ? `The ${money(refundedAmount)} payment for this checkout has been refunded to your ${refundTarget}. It can take a few business days to appear.`
                : mode === "processing"
                  ? `${provider} is still confirming this payment. Your order will update automatically — you can safely leave this page.`
                  : `Your ${isMobileMoney ? "Mobile Money" : "card"} payment went through. We're waiting for the final confirmation from the store.`}
          </p>

          <div className="mx-auto mt-6 grid max-w-md gap-2 rounded-2xl bg-surface p-4 text-left text-xs sm:grid-cols-2">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted">Reference</p>
              <p className="mt-1 font-semibold">{reference || "—"}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted">{isRefunded ? "Refunded" : "Amount"}</p>
              <p className="mt-1 font-semibold">{money(isRefunded ? refundedAmount : total)}</p>
              {chargedAmount && !isRefunded && (
                <p className="mt-0.5 text-[10px] text-muted">Charged as {chargedAmount} by {provider}</p>
              )}
            </div>
            {method && (
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted">{isRefunded ? "Refunded to" : "Paid with"}</p>
                <p className="mt-1 font-semibold">{method}</p>
              </div>
            )}
            {checkout?.paidAt && (
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted">Paid on</p>
                <p className="mt-1 font-semibold">{new Date(checkout.paidAt).toLocaleDateString()}</p>
              </div>
            )}
            {isRefunded && checkout?.refundedAt && (
              <div>
                <p className="text-[10px] uppercase tracking-wide text-muted">Refunded on</p>
                <p className="mt-1 font-semibold">{new Date(checkout.refundedAt).toLocaleDateString()}</p>
              </div>
            )}
          </div>

          {!isRefunded && refunded > 0 && (
            <p className="mx-auto mt-3 max-w-md rounded-xl bg-orange-50 p-3 text-[11px] text-orange-800">
              {money(refunded)} has been refunded to your {refundTarget}. It can take a few business days to appear.
            </p>
          )}

          {!paid && !isRefunded && (
            <div className="mx-auto mt-5 flex max-w-md flex-col items-center gap-3">
              {error && <p role="alert" className="w-full rounded-lg bg-red-50 p-3 text-[11px] text-red-600">{error}</p>}
              {onCheckStatus && (
                <button
                  type="button"
                  onClick={onCheckStatus}
                  disabled={checking}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-3 text-xs font-semibold text-white transition-colors hover:bg-black disabled:opacity-60"
                >
                  {checking && <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />}
                  {checking ? "Checking status…" : "Check payment status"}
                </button>
              )}
              <p className="flex items-center gap-1.5 text-[10px] text-muted">
                <LockIcon className="size-3 text-green-700" />
                Your payment is secured by {provider}.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="mt-5 rounded-3xl border border-black/10 bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold">What happens next</h3>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-muted">
            <ShieldIcon className="size-3.5 text-green-700" />
            Protected payment
          </span>
        </div>

        <ol className="mt-4 grid gap-2 text-[11px] sm:grid-cols-3">
          <li className="rounded-xl bg-surface p-3">
            <p className={`font-semibold ${isRefunded ? "text-orange-700" : "text-green-700"}`}>
              1. {isRefunded ? "Refund issued" : `Payment ${paid ? "confirmed" : "received"}`}
            </p>
            <p className="mt-1 text-muted">
              {isRefunded
                ? `The amount is on its way back to your ${refundTarget}.`
                : `Paid securely with ${provider}.`}
            </p>
          </li>
          <li className="rounded-xl bg-surface p-3">
            <p className="font-semibold">{isRefunded ? "2. Store notified" : "2. Devicetechmart prepares"}</p>
            <p className="mt-1 text-muted">
              {isRefunded
                ? "Devicetechmart has been told to release the items."
                : "Devicetechmart prepares your items and updates the order as they go."}
            </p>
          </li>
          <li className="rounded-xl bg-surface p-3">
            <p className="font-semibold">
              3. {isRefunded ? "Order closed" : checkout?.fulfilment === "delivery" ? "One delivery" : "Pickup"}
            </p>
            <p className="mt-1 text-muted">
              {isRefunded
                ? "This checkout is now closed. You can shop again anytime."
                : checkout?.fulfilment === "delivery"
                  ? "Everything arrives together for the single delivery fee."
                  : "Collect your items from Devicetechmart at the store number shown on your order."}
            </p>
          </li>
        </ol>

        <ul className="mt-5 divide-y divide-black/10">
          {orderList.map((order) => {
            const delivery = checkout ? deliveryFeeForOrder(checkout, order.id) : 0;
            const deliveryIncluded =
              checkout && checkout.fulfilment === "delivery" && checkout.deliveryFee > 0 && !delivery;
            return (
              <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <p className="font-semibold">
                    {order.seller?.name ?? "Devicetechmart"} · Order {order.orderNumber}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted">
                    {order.items.length} item{order.items.length > 1 ? "s" : ""} · {money(order.total + delivery)}
                  </p>
                  {order.creditDiscount > 0 && (
                    <p className="mt-0.5 text-[10px] text-green-700">
                      Includes {order.creditsRedeemed} promo credit{order.creditsRedeemed === 1 ? "" : "s"} (−{money(order.creditDiscount)})
                    </p>
                  )}
                  {delivery > 0 && (
                    <p className="mt-0.5 text-[10px] font-semibold text-brand-dark">
                      + {money(delivery)} delivery
                    </p>
                  )}
                  {deliveryIncluded && <p className="mt-0.5 text-[10px] text-green-700">Delivery included</p>}
                </div>
                <OrderStatusBadge status={order.status} />
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={reference ? `/account/orders/${encodeURIComponent(reference)}` : "/account/orders"}
          className="rounded-full bg-brand px-7 py-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark"
        >
          {isRefunded ? "View order" : "Track this order"}
        </Link>
        <Link
          href="/collection"
          className="rounded-full border border-ink px-7 py-3 text-xs font-semibold transition-colors hover:bg-ink hover:text-white"
        >
          Keep shopping
        </Link>
      </div>
    </div>
  );
}
