"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import {
  ApiError,
  BASE_CURRENCY,
  formatMinor,
  money,
  paymentsApi,
  type CardAuthorizationInput,
  type CardInput,
  type Checkout,
  type Payment,
  type PaymentAuthorization,
  type PaymentOptions,
} from "../lib/api";
import CheckoutOrderSummary from "./CheckoutOrderSummary";
import { CheckIcon, CreditCardIcon, LockIcon, ShieldIcon } from "./Icons";

type Props = {
  checkout: Checkout;
  // Server quote for the direct card charge (amount converted to the card
  // currency). Null while it loads or when the quote request failed.
  cardQuote?: PaymentOptions["card"] | null;
  testMode?: boolean;
  customerEmail?: string;
  cancelLabel: string;
  cancelling: boolean;
  onPaid: (status: "succeeded" | "processing") => void | Promise<void>;
  onCancel: () => void | Promise<void>;
};

type Step = "form" | "pin" | "avs" | "otp";

const input =
  "w-full rounded-lg border border-black/15 px-4 py-3 text-xs outline-none transition-colors focus:border-brand";

const digitsOnly = (value: string) => value.replace(/\D/g, "");

function formatCardNumber(value: string) {
  return digitsOnly(value).slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiry(value: string) {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

// The dedicated card page. Card details are encrypted in the API and sent to
// Flutterwave for the charge; the storefront never stores them.
export default function CheckoutCardPayment({
  checkout,
  cardQuote,
  testMode,
  customerEmail,
  cancelLabel,
  cancelling,
  onPaid,
  onCancel,
}: Props) {
  const [step, setStep] = useState<Step>("form");
  const [card, setCard] = useState({
    cardName: checkout.contact.name,
    cardNumber: "",
    expiry: "",
    cardCvv: "",
  });
  const [payerPhone, setPayerPhone] = useState(checkout.contact.phone);
  const [pin, setPin] = useState("");
  const [otp, setOtp] = useState("");
  const [billing, setBilling] = useState({
    address: checkout.deliveryAddress?.line1 ?? "",
    city: checkout.deliveryAddress?.city ?? "",
    state: "",
    country: "Rwanda",
    zipcode: "",
  });
  const [payment, setPayment] = useState<Payment | null>(null);
  const [authorization, setAuthorization] = useState<PaymentAuthorization | null>(null);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cardUnavailable = cardQuote ? !cardQuote.enabled : false;
  const cardCharge =
    cardQuote?.amountMinor != null && cardQuote.currency
      ? formatMinor(cardQuote.amountMinor, cardQuote.currency)
      : money(checkout.total);
  const cardCurrency = (cardQuote?.currency ?? BASE_CURRENCY).toUpperCase();
  const cardChargedInOtherCurrency = cardCurrency !== BASE_CURRENCY;

  const cardInput: CardInput = {
    cardNumber: digitsOnly(card.cardNumber),
    cardCvv: digitsOnly(card.cardCvv),
    expiryMonth: digitsOnly(card.expiry).slice(0, 2),
    expiryYear: digitsOnly(card.expiry).slice(2),
    cardName: card.cardName.trim() || checkout.contact.name,
    phone: payerPhone.trim() || checkout.contact.phone,
  };

  function update<Field extends keyof typeof card>(field: Field, value: string) {
    setCard((current) => ({ ...current, [field]: value }));
    if (error) setError(null);
  }

  function validateCard() {
    const number = digitsOnly(card.cardNumber);
    if (number.length < 13 || number.length > 19) return "Enter a valid card number.";
    if (!/^\d{2}\/\d{2}$/.test(card.expiry)) return "Enter the expiry date as MM/YY.";
    const month = Number(card.expiry.slice(0, 2));
    if (month < 1 || month > 12) return "Enter a valid expiry month.";
    if (!/^\d{3,4}$/.test(digitsOnly(card.cardCvv))) return "Enter the 3 or 4 digit CVV.";
    if (card.cardName.trim().length < 2) return "Enter the cardholder name.";
    if (digitsOnly(payerPhone).length < 7) return "Enter the phone number registered with the card.";
    return null;
  }

  async function handleResult(result: { payment: Payment; authorization: PaymentAuthorization }) {
    setPayment(result.payment);
    setAuthorization(result.authorization);
    const mode = result.authorization.mode;

    if (mode === "redirect" && result.authorization.redirect) {
      // 3-D Secure or bank verification happens on the bank's page, then the
      // customer returns to /checkout?ref=... where the API verifies the charge.
      window.location.assign(result.authorization.redirect);
      return;
    }

    if (mode === "pin") {
      setPin("");
      setStep("pin");
      return;
    }

    if (mode === "avs_noauth" || mode === "avs") {
      setStep("avs");
      return;
    }

    if (mode === "otp") {
      setOtp("");
      setStep("otp");
      return;
    }

    if (result.payment.status === "succeeded") {
      await onPaid("succeeded");
      return;
    }
    if (result.payment.status === "processing" || result.payment.status === "requires_confirmation") {
      await onPaid("processing");
      return;
    }
    if (result.payment.status === "failed") {
      setError(result.payment.failureMessage || "Your card was declined. Please try another card.");
      setStep("form");
      return;
    }
    setError("Your card needs another authorization step. Please try again.");
    setStep("form");
  }

  async function submitCard(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step !== "form") return;
    const problem = validateCard();
    if (problem) {
      setError(problem);
      return;
    }

    setPaying(true);
    setError(null);
    try {
      const result = await paymentsApi.card(checkout.reference, {
        ...cardInput,
        cardName: cardInput.cardName || checkout.contact.name,
      });
      await handleResult(result);
    } catch (err) {
      setError(err instanceof ApiError || err instanceof Error ? err.message : "Your payment could not be started.");
    } finally {
      setPaying(false);
    }
  }

  async function submitAuthorization(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPaying(true);
    setError(null);
    try {
      const auth: CardAuthorizationInput = {
        mode: authorization?.mode ?? "pin",
        ...(step === "pin"
          ? { pin: digitsOnly(pin) }
          : {
              address: billing.address.trim(),
              city: billing.city.trim(),
              state: billing.state.trim(),
              country: billing.country.trim(),
              zipcode: billing.zipcode.trim(),
            }),
      };
      const result = await paymentsApi.authorizeCard(checkout.reference, cardInput, auth);
      await handleResult(result);
    } catch (err) {
      setError(err instanceof ApiError || err instanceof Error ? err.message : "Your card could not be authorized.");
    } finally {
      setPaying(false);
    }
  }

  async function submitOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPaying(true);
    setError(null);
    try {
      const result = await paymentsApi.validateCard(checkout.reference, digitsOnly(otp));
      await handleResult(result);
    } catch (err) {
      setError(err instanceof ApiError || err instanceof Error ? err.message : "The OTP could not be verified.");
    } finally {
      setPaying(false);
    }
  }

  function backToCard() {
    setStep("form");
    setPin("");
    setOtp("");
    setError(null);
  }

  const title =
    step === "pin"
      ? "Enter your card PIN"
      : step === "avs"
        ? "Confirm your billing address"
        : step === "otp"
          ? "Enter the OTP from your bank"
          : "Card payment";

  const description =
    step === "pin"
      ? "Your bank asked for the PIN for this card. Devicetechmart never stores it."
      : step === "avs"
        ? "Your bank checks these billing details. Use the address registered to the card."
        : step === "otp"
          ? "We sent a one-time code to the phone number registered with your bank."
          : `Your order is reserved. The card is charged ${cardCharge}, then we'll send it to Devicetechmart to prepare.`;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <section className="overflow-hidden rounded-3xl border border-black/10 bg-white shadow-[0_24px_70px_-48px_rgba(28,28,28,0.45)]">
        <div className="h-1.5 bg-gradient-to-r from-brand via-[#ffb37d] to-peach" />
        <div className="p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-dark">
                  Step 2 of 3
                </span>
                {testMode && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-semibold text-amber-800">
                    Flutterwave sandbox
                  </span>
                )}
              </div>
              <h2 className="mt-3 text-xl font-bold tracking-tight">{title}</h2>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">{description}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-3 py-1.5 text-[10px] font-semibold text-ink shadow-sm">
              <ShieldIcon className="size-3.5 text-green-700" />
              Secure checkout
            </span>
          </div>

          <div className="mt-6 rounded-2xl bg-surface/70 p-1.5">
            <div className="rounded-[14px] bg-white p-4 sm:p-5">
              {cardUnavailable ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-[11px] leading-relaxed text-amber-900">
                  <p className="font-semibold">Card payments are not available right now.</p>
                  <p className="mt-1">
                    You can still pay for this order with Mobile Money, or try the card again later.
                  </p>
                  <Link
                    href={`/checkout?ref=${encodeURIComponent(checkout.reference)}`}
                    className="mt-3 inline-block rounded-full bg-brand px-5 py-2 text-[11px] font-semibold text-white hover:bg-brand-dark"
                  >
                    Choose another payment method
                  </Link>
                </div>
              ) : (
                <>
                  {step === "form" && (
                    <form onSubmit={submitCard} className="space-y-4">
                      <div>
                        <label htmlFor="card-name" className="text-[11px] font-semibold">
                          Cardholder name
                        </label>
                        <input
                          id="card-name"
                          name="card-name"
                          autoComplete="cc-name"
                          value={card.cardName}
                          onChange={(event) => update("cardName", event.target.value)}
                          placeholder="Name on the card"
                          className={`${input} mt-1.5`}
                        />
                      </div>

                      <div>
                        <label htmlFor="card-number" className="text-[11px] font-semibold">
                          Card number
                        </label>
                        <div className="relative mt-1.5">
                          <input
                            id="card-number"
                            name="card-number"
                            inputMode="numeric"
                            autoComplete="cc-number"
                            value={card.cardNumber}
                            onChange={(event) => update("cardNumber", formatCardNumber(event.target.value))}
                            placeholder="0000 0000 0000 0000"
                            className={`${input} pr-12 tracking-[0.08em]`}
                          />
                          <CreditCardIcon className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="card-expiry" className="text-[11px] font-semibold">
                            Expiry
                          </label>
                          <input
                            id="card-expiry"
                            name="card-expiry"
                            inputMode="numeric"
                            autoComplete="cc-exp"
                            value={card.expiry}
                            onChange={(event) => update("expiry", formatExpiry(event.target.value))}
                            placeholder="MM/YY"
                            className={`${input} mt-1.5`}
                          />
                        </div>
                        <div>
                          <label htmlFor="card-cvv" className="text-[11px] font-semibold">
                            CVV
                          </label>
                          <input
                            id="card-cvv"
                            name="card-cvv"
                            inputMode="numeric"
                            autoComplete="cc-csc"
                            value={card.cardCvv}
                            onChange={(event) => update("cardCvv", digitsOnly(event.target.value).slice(0, 4))}
                            placeholder="123"
                            className={`${input} mt-1.5`}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="card-phone" className="text-[11px] font-semibold">
                          Phone number
                        </label>
                        <input
                          id="card-phone"
                          name="card-phone"
                          type="tel"
                          autoComplete="tel"
                          value={payerPhone}
                          onChange={(event) => setPayerPhone(event.target.value)}
                          placeholder="Phone registered with the card"
                          className={`${input} mt-1.5`}
                        />
                      </div>

                      {error && (
                        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-[11px] leading-relaxed text-red-700">
                          {error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={paying}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-xs font-bold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {paying ? (
                          <>
                            <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />
                            Processing payment…
                          </>
                        ) : (
                          <>
                            <LockIcon className="size-4" />
                            Pay {cardCharge}
                          </>
                        )}
                      </button>
                    </form>
                  )}

                  {(step === "pin" || step === "avs") && (
                    <form onSubmit={submitAuthorization} className="space-y-4">
                      {step === "pin" ? (
                        <div>
                          <label htmlFor="card-pin" className="text-[11px] font-semibold">
                            Card PIN
                          </label>
                          <input
                            id="card-pin"
                            name="card-pin"
                            type="password"
                            inputMode="numeric"
                            autoComplete="off"
                            value={pin}
                            onChange={(event) => {
                              setPin(digitsOnly(event.target.value).slice(0, 6));
                              if (error) setError(null);
                            }}
                            placeholder="••••"
                            className={`${input} mt-1.5 tracking-[0.3em]`}
                            autoFocus
                          />
                          <p className="mt-2 text-[10px] text-muted">
                            Only the last 4 digits of your card are stored. Your PIN is sent straight to Flutterwave.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div>
                            <label htmlFor="billing-address" className="text-[11px] font-semibold">
                              Billing address
                            </label>
                            <input
                              id="billing-address"
                              value={billing.address}
                              onChange={(event) => setBilling({ ...billing, address: event.target.value })}
                              placeholder="Street address"
                              className={`${input} mt-1.5`}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <input
                              aria-label="City"
                              value={billing.city}
                              onChange={(event) => setBilling({ ...billing, city: event.target.value })}
                              placeholder="City"
                              className={input}
                            />
                            <input
                              aria-label="State"
                              value={billing.state}
                              onChange={(event) => setBilling({ ...billing, state: event.target.value })}
                              placeholder="State"
                              className={input}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <input
                              aria-label="Country"
                              value={billing.country}
                              onChange={(event) => setBilling({ ...billing, country: event.target.value })}
                              placeholder="Country"
                              className={input}
                            />
                            <input
                              aria-label="ZIP code"
                              value={billing.zipcode}
                              onChange={(event) => setBilling({ ...billing, zipcode: event.target.value })}
                              placeholder="ZIP code"
                              className={input}
                            />
                          </div>
                        </div>
                      )}

                      {error && (
                        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-[11px] leading-relaxed text-red-700">
                          {error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={paying || (step === "pin" && pin.length < 4)}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-xs font-bold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {paying ? (
                          <>
                            <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />
                            Confirming…
                          </>
                        ) : (
                          <>
                            <LockIcon className="size-4" />
                            Confirm payment · {cardCharge}
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={backToCard}
                        disabled={paying}
                        className="w-full text-center text-[11px] font-semibold text-muted underline underline-offset-2 disabled:opacity-50"
                      >
                        Use a different card
                      </button>
                    </form>
                  )}

                  {step === "otp" && (
                    <form onSubmit={submitOtp} className="space-y-4">
                      <div>
                        <label htmlFor="card-otp" className="text-[11px] font-semibold">
                          One-time code
                        </label>
                        <input
                          id="card-otp"
                          name="card-otp"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          value={otp}
                          onChange={(event) => {
                            setOtp(digitsOnly(event.target.value).slice(0, 8));
                            if (error) setError(null);
                          }}
                          placeholder="123456"
                          className={`${input} mt-1.5 tracking-[0.25em]`}
                          autoFocus
                        />
                      </div>

                      {error && (
                        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-[11px] leading-relaxed text-red-700">
                          {error}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={paying || otp.length < 4}
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-xs font-bold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {paying ? (
                          <>
                            <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />
                            Verifying…
                          </>
                        ) : (
                          <>
                            <LockIcon className="size-4" />
                            Verify and pay {cardCharge}
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={backToCard}
                        disabled={paying}
                        className="w-full text-center text-[11px] font-semibold text-muted underline underline-offset-2 disabled:opacity-50"
                      >
                        Use a different card
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4">
            <p className="flex items-start gap-2 text-[10px] leading-relaxed text-muted">
              <LockIcon className="mt-0.5 size-3.5 shrink-0 text-green-700" />
              <span>
                Card details are encrypted in transit and processed by Flutterwave. Devicetechmart never stores your
                full card number or PIN.
              </span>
            </p>
            <button
              type="button"
              onClick={onCancel}
              disabled={paying || cancelling}
              className="text-[11px] font-semibold text-muted underline underline-offset-2 transition-colors hover:text-brand disabled:opacity-50"
            >
              {cancelling ? "Cancelling…" : cancelLabel}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted">
            <span className="inline-flex items-center gap-1">
              <CheckIcon className="size-3 text-green-700" /> 3-D Secure ready
            </span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <CheckIcon className="size-3 text-green-700" /> Secured by Flutterwave
            </span>
            {payment?.paymentMethod?.last4 && (
              <>
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  <CheckIcon className="size-3 text-green-700" /> Card ending {payment.paymentMethod.last4}
                </span>
              </>
            )}
          </div>
        </div>
      </section>

      <CheckoutOrderSummary
        checkout={checkout}
        cancelLabel={cancelLabel}
        cancelling={cancelling}
        onCancel={onCancel}
        disabled={paying}
        charge={cardChargedInOtherCurrency ? { label: "Charged by Flutterwave", value: cardCharge } : null}
        customerEmail={customerEmail}
        noteTitle="Card payment · Flutterwave"
        noteText={
          checkout.fulfilment === "delivery"
            ? "Charged once for this checkout. Your order is delivered together for a single delivery fee."
            : "Charged once for this checkout. Collect your items from Devicetechmart at no delivery cost."
        }
        noteIcon={
          <Image
            src="/card_logo.png"
            alt=""
            width={14}
            height={14}
            className="size-3.5 rounded-[3px] object-cover"
          />
        }
      />
    </div>
  );
}
