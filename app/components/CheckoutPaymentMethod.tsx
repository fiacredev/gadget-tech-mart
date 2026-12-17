"use client";

import Image from "next/image";
import { useState } from "react";
import {
  money,
  type Checkout,
  type HostedPaymentMethod,
  type Payment,
} from "../lib/api";
import CheckoutOrderSummary from "./CheckoutOrderSummary";
import { CheckIcon, LockIcon, ShieldIcon } from "./Icons";

type Props = {
  checkout: Checkout;
  payment?: Payment | null;
  starting: boolean;
  error: string | null;
  cancelLabel: string;
  cancelling: boolean;
  onContinue: (method: HostedPaymentMethod) => void | Promise<void>;
  onCancel: () => void | Promise<void>;
};

const OPEN_STATUSES: Payment["status"][] = [
  "requires_payment_method",
  "requires_confirmation",
  "requires_action",
  "processing",
];

const METHOD_COPY: Record<
  HostedPaymentMethod,
  { title: string; subtitle: string; bullets: string[] }
> = {
  card: {
    title: "Pay by card",
    subtitle: "Enter your card number, expiry date and CVV",
    bullets: [
      "Use a debit or credit card. Your bank may ask for a 3-D Secure check.",
      "You'll enter your card details on our secure card page. GadgetBazar never stores your full card number or CVV.",
      "You'll be brought back to your order once the payment is complete.",
    ],
  },
  mobile_money: {
    title: "Pay with Mobile Money",
    subtitle: "Approve the wallet prompt on Flutterwave",
    bullets: [
      "Choose your Mobile Money network on Flutterwave's secure page.",
      "Approve the payment with your Mobile Money PIN. Never share it with anyone.",
      "You'll be brought back here when the payment is complete.",
    ],
  },
};

export default function CheckoutPaymentMethod({
  checkout,
  payment,
  starting,
  error,
  cancelLabel,
  cancelling,
  onContinue,
  onCancel,
}: Props) {
  const [choice, setChoice] = useState<HostedPaymentMethod | null>(null);

  // A hosted link that is still valid can be reopened instead of creating a
  // second payment for the same order.
  const resumable = Boolean(
    payment?.providerRedirectUrl && OPEN_STATUSES.includes(payment.status),
  );

  // When Flutterwave already has a method-specific page open, keep the choice
  // on that method so the customer reopens the same attempt instead of being
  // sent to a page that cannot complete the newly selected method.
  const lockedMethod: HostedPaymentMethod | null =
    resumable && (payment?.method === "card" || payment?.method === "mobile_money")
      ? payment.method
      : null;
  const selected: HostedPaymentMethod = lockedMethod ?? choice ?? "card";
  const selectedIsMobile = selected === "mobile_money";
  const copy = METHOD_COPY[selected];
  const resumeLabel =
    payment?.method === "mobile_money"
      ? "Mobile Money"
      : payment?.method === "card"
        ? "card"
        : "Flutterwave";

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <section className="overflow-hidden rounded-3xl border border-black/10 bg-white shadow-[0_24px_70px_-48px_rgba(28,28,28,0.45)]">
        <div className="h-1.5 bg-gradient-to-r from-brand via-[#ffb37d] to-peach" />
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-dark">
                Step 2 of 3
              </span>
              <h2 className="mt-3 text-xl font-bold tracking-tight">Pay securely with Flutterwave</h2>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">
                Your order is reserved. Choose card or Mobile Money below. Card payments open
                our secure card form; Mobile Money continues on Flutterwave&apos;s secure page.
                We&apos;ll confirm it automatically when you return.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1.5 text-[10px] font-semibold text-ink shadow-sm">
              <ShieldIcon className="size-3.5 text-green-700" />
              Secure checkout
            </span>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
            {(["card", "mobile_money"] as const).map((method) => {
              const active = selected === method;
              const disabled =
                starting || cancelling || Boolean(lockedMethod && lockedMethod !== method);
              return (
                <button
                  key={method}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setChoice(method)}
                  disabled={disabled}
                  className={`relative flex w-full items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    active ? "border-brand bg-brand/5" : "border-black/10 bg-white hover:border-black/20"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`flex size-10 items-center justify-center overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm ${
                        method === "mobile_money" ? "bg-[#ffcb05]" : ""
                      }`}
                    >
                      <Image
                        src={method === "mobile_money" ? "/mtn_logo.jpg" : "/card_logo.png"}
                        alt=""
                        width={40}
                        height={40}
                        className="size-10 object-cover"
                      />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold">
                        {method === "mobile_money" ? "Mobile Money" : "Card"}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-muted">
                        {method === "mobile_money" ? "Approve with your MoMo PIN" : "Debit or credit card"}
                      </span>
                    </span>
                  </span>
                  {active && (
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                      <CheckIcon className="size-3" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-2xl border border-black/10 bg-surface/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold">{copy.title}</p>
                <p className="mt-0.5 text-[11px] text-muted">{copy.subtitle}</p>
              </div>
              <p className="text-lg font-bold">{money(checkout.total)}</p>
            </div>

            <ul className="mt-4 space-y-2 text-[11px] text-muted">
              {copy.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2">
                  <CheckIcon className="mt-0.5 size-3 shrink-0 text-green-700" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          {resumable && (
            <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">
              This checkout already has a{" "}
              {resumeLabel} payment in progress.{" "}
              {payment?.method === "mobile_money"
                ? "Continue to reopen the same secure page."
                : "Continue to finish it."}
            </p>
          )}

          {error && (
            <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-[11px] leading-relaxed text-red-700">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={() => onContinue(selected)}
            disabled={starting || cancelling}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-xs font-bold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {starting ? (
              <>
                <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />
                Opening secure payment…
              </>
            ) : (
              <>
                <LockIcon className="size-4" />
                {resumable
                  ? "Continue to secure payment"
                  : selectedIsMobile
                    ? `Pay ${money(checkout.total)} with Mobile Money`
                    : `Pay ${money(checkout.total)} by card`}
              </>
            )}
          </button>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4">
            <p className="flex items-start gap-2 text-[10px] leading-relaxed text-muted">
              <LockIcon className="mt-0.5 size-3.5 shrink-0 text-green-700" />
              <span>
                {selectedIsMobile
                  ? "You are leaving GadgetBazar for Flutterwave's secure payment page."
                  : "Your card details are entered on the next secure step and sent straight to Flutterwave."}
              </span>
            </p>
            <button
              type="button"
              onClick={onCancel}
              disabled={starting || cancelling}
              className="text-[11px] font-semibold text-muted underline underline-offset-2 transition-colors hover:text-brand disabled:opacity-50"
            >
              {cancelling ? "Cancelling…" : cancelLabel}
            </button>
          </div>
        </div>
      </section>

      <CheckoutOrderSummary
        checkout={checkout}
        cancelLabel={cancelLabel}
        cancelling={cancelling}
        onCancel={onCancel}
        disabled={starting}
        noteTitle="Flutterwave secure checkout"
        noteText="Charged once for this checkout. Your order is delivered together for a single delivery fee."
        noteIcon={
          <Image src="/card_logo.png" alt="" width={14} height={14} className="size-3.5 rounded-[3px] object-cover" />
        }
      />
    </div>
  );
}
