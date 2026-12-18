"use client";

import type { ReactNode } from "react";
import { deliveryFeeForOrder, money, type Checkout } from "../lib/api";

type Props = {
  checkout: Checkout;
  cancelLabel: string;
  cancelling: boolean;
  onCancel: () => void | Promise<void>;
  disabled?: boolean;
  // What the payment provider will charge, when it differs from the checkout
  // total (for example a card charged in USD for an RWF order).
  charge?: { label: string; value: string } | null;
  customerEmail?: string;
  noteTitle: string;
  noteText: string;
  noteIcon?: ReactNode;
};

// The shared order summary aside used by the payment-method and card screens.
export default function CheckoutOrderSummary({
  checkout,
  cancelLabel,
  cancelling,
  onCancel,
  disabled,
  charge,
  customerEmail,
  noteTitle,
  noteText,
  noteIcon,
}: Props) {
  return (
    <aside className="h-fit rounded-3xl border border-black/10 bg-surface p-5 lg:sticky lg:top-6 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold">Order summary</h2>
        <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-muted">
          Devicetechmart
        </span>
      </div>

      <ul className="mt-4 space-y-2.5 text-xs">
        {checkout.orders.map((order) => {
          const delivery = deliveryFeeForOrder(checkout, order.id);
          const deliveryIncluded = checkout.fulfilment === "delivery" && checkout.deliveryFee > 0 && !delivery;
          return (
            <li key={order.id} className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{order.seller?.name ?? "Devicetechmart"}</p>
                <p className="mt-0.5 text-[11px] text-muted">
                  {order.items.length} item{order.items.length > 1 ? "s" : ""}
                  {order.seller?.doorNumber ? ` · Store ${order.seller.doorNumber}` : ""}
                </p>
                {delivery > 0 && (
                  <p className="mt-1 text-[10px] font-semibold text-brand-dark">
                    + {money(delivery)} delivery
                  </p>
                )}
                {deliveryIncluded && <p className="mt-1 text-[10px] text-green-700">Delivery included</p>}
              </div>
              <p className="shrink-0 font-semibold">{money(order.total + delivery)}</p>
            </li>
          );
        })}
      </ul>

      <dl className="mt-4 space-y-2 border-t border-black/10 pt-4 text-xs">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd>{money(checkout.subtotal)}</dd>
        </div>
        {checkout.creditDiscount > 0 && (
          <div className="flex justify-between text-green-700">
            <dt>Promo credits ({checkout.creditsRedeemed})</dt>
            <dd>−{money(checkout.creditDiscount)}</dd>
          </div>
        )}
        {checkout.promoCode && (
          <div className="flex justify-between">
            <dt className="text-muted">Promo code</dt>
            <dd className="font-mono font-semibold">{checkout.promoCode}</dd>
          </div>
        )}
        {checkout.fulfilment === "pickup" && (
          <div className="flex justify-between">
            <dt className="text-muted">Pickup</dt>
            <dd>Free</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between border-t border-black/10 pt-3">
          <dt className="text-sm font-bold">Total</dt>
          <dd className="text-lg font-bold">{money(checkout.total)}</dd>
        </div>
        {charge && (
          <div className="flex justify-between text-[11px] text-muted">
            <dt>{charge.label}</dt>
            <dd className="font-semibold text-ink">{charge.value}</dd>
          </div>
        )}
      </dl>

      <div className="mt-4 rounded-xl bg-white/80 p-3 text-[11px] leading-relaxed text-muted">
        <p className="flex items-center gap-1.5 font-semibold text-ink">
          {noteIcon}
          {noteTitle}
        </p>
        <p className="mt-1">{noteText}</p>
      </div>

      <p className="mt-3 text-[11px] text-muted">
        Reference <span className="font-semibold text-ink">{checkout.reference}</span>
      </p>

      {customerEmail && (
        <p className="mt-1 truncate text-[11px] text-muted">
          Receipt to <span className="font-semibold text-ink">{customerEmail}</span>
        </p>
      )}

      <button
        type="button"
        onClick={onCancel}
        disabled={disabled || cancelling}
        className="mt-5 w-full rounded-full border border-black/15 bg-white py-2.5 text-[11px] font-semibold transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
      >
        {cancelling ? "Cancelling order…" : cancelLabel}
      </button>
    </aside>
  );
}
