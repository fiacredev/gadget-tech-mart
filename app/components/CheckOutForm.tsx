"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCart, useCartDetails } from "../lib/Cart";
import { useAuth } from "../lib/Auth";
import { quoteCredits, CREDIT_REDEMPTION_THRESHOLD } from "../lib/credits";
import {
  ApiError,
  customerApi,
  money,
  paymentsApi,
  type Checkout,
  type HostedPaymentMethod,
  type Order,
  type Payment,
} from "../lib/api";
import CheckoutConfirmation from "./CheckoutConfirmation";
import CheckoutPaymentMethod from "./CheckoutPaymentMethod";
import { CreditCardIcon, LockIcon } from "./Icons";

const DELIVERY_FEE = Number(process.env.NEXT_PUBLIC_DELIVERY_FEE ?? 5000);
const PROMO_CREDIT_UNIT = Number(process.env.NEXT_PUBLIC_PROMO_CREDIT_UNIT ?? 30000) || 30000;
const input = "w-full rounded-lg border border-black/15 px-4 py-3 text-xs outline-none focus:border-brand";

type ConfirmationMode = "paid" | "processing" | "pending" | "refunded";
type Stage = "form" | "method" | "confirmation" | "cancelled" | "payment-error";

// Maps the server's payment summary onto the confirmation screen. A partial
// refund is still a successful payment, with the refunded amount shown on top.
const OPEN_PAYMENT_STATUSES: Payment["status"][] = [
  "requires_payment_method",
  "requires_confirmation",
  "requires_action",
  "canceled",
  "failed",
];

function confirmationModeFor(checkout: Checkout, payment: Payment | null): ConfirmationMode {
  if (checkout.paymentStatus === "refunded" || payment?.status === "refunded") return "refunded";
  if (
    checkout.paymentStatus === "paid" ||
    checkout.paymentStatus === "partially_refunded" ||
    payment?.status === "succeeded" ||
    payment?.status === "partially_refunded"
  ) {
    return "paid";
  }
  if (payment && OPEN_PAYMENT_STATUSES.includes(payment.status)) return "pending";
  if (checkout.paymentStatus === "processing" || payment?.status === "processing") return "processing";
  return "pending";
}

export default function CheckoutForm() {
  const { clear } = useCart();
  const { groups, subtotal, loading } = useCartDetails();
  const { ready, session, customer } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const resumeRef = searchParams.get("ref");
  const paidFlag = searchParams.get("paid") === "1";
  // Flutterwave appends its result to the return URL. It is only used for UX;
  // the API always verifies the transaction before changing the order.
  const returnedStatus = (searchParams.get("status") ?? "").trim().toLowerCase();
  const returnedUnsuccessful =
    Boolean(returnedStatus) && !["successful", "success", "completed"].includes(returnedStatus);

  // A confirmed payment leaves the checkout flow and lands on the customer's
  // order list, where the paid checkout is at the top.
  const goToOrders = useCallback(() => {
    router.replace("/account/orders");
  }, [router]);

  const [method, setMethod] = useState<"delivery" | "pickup">("pickup");
  const [contact, setContact] = useState({ name: "", phone: "", email: "" });
  const [address, setAddress] = useState({ line1: "", city: "", notes: "" });
  const [promoCode, setPromoCode] = useState(() => (searchParams.get("promo") ?? "").toUpperCase());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [stage, setStage] = useState<Stage>("form");
  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [confirmationMode, setConfirmationMode] = useState<ConfirmationMode>("paid");
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [startingPayment, setStartingPayment] = useState(false);
  const [checking, setChecking] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [resuming, setResuming] = useState(Boolean(resumeRef));
  const loadedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!customer) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setContact((current) => ({
      name: current.name || customer.name,
      phone: current.phone || customer.phoneNumber,
      email: current.email || customer.email,
    }));
  }, [customer]);

  // Starting a fresh /checkout (without a reference) clears any resumed payment
  // screen that was open before, so the address form is shown again.
  useEffect(() => {
    if (resumeRef || loadedRef.current === null) return;
    loadedRef.current = null;
    setStage("form");
    setCheckout(null);
    setOrders([]);
    setPayment(null);
    setPaymentError(null);
    setStartingPayment(false);
    setConfirmationMode("paid");
    setResuming(false);
  }, [resumeRef]);

  const startPayment = useCallback(
    async (target: Checkout, method: HostedPaymentMethod = "card") => {
      setPaymentError(null);

      // Card payments have their own page where the customer enters the card
      // number, expiry and CVV. Only Mobile Money leaves for Flutterwave.
      if (method === "card") {
        router.push(`/checkout/card?ref=${encodeURIComponent(target.reference)}`);
        return;
      }

      setStartingPayment(true);

      try {
        // The API creates a Flutterwave hosted checkout and returns its URL.
        // The Mobile Money PIN stays on Flutterwave.
        const result = await paymentsApi.hostedMobileMoney(target.reference);
        setCheckout(target);
        setPayment(result.payment);

        if (result.checkoutUrl) {
          window.location.assign(result.checkoutUrl);
          return;
        }

        // The payment may already be settled (for example a fast webhook).
        const mode = confirmationModeFor(target, result.payment);
        if (mode === "paid") {
          goToOrders();
          return;
        }
        if (mode === "processing" || mode === "refunded") {
          setConfirmationMode(mode);
          setStage("confirmation");
          return;
        }

        setPaymentError("Flutterwave did not return a payment page. Please try again.");
        setStage("method");
      } catch (err) {
        // The payment may have completed while this request was in flight (for
        // example a delayed webhook). Re-read the authoritative state before
        // showing an error screen.
        try {
          const fresh = await customerApi.getCheckout(target.reference);
          let latest: Payment | null = null;
          try {
            latest = (await paymentsApi.get(target.reference)).payment;
          } catch {
            // The checkout summary alone is enough to detect a completed payment.
          }

          if (fresh.status === "cancelled") {
            setCheckout(fresh);
            setPayment(latest);
            setStage("cancelled");
            return;
          }

          const mode = confirmationModeFor(fresh, latest);
          if (mode === "paid") {
            goToOrders();
            return;
          }
          if (mode !== "pending") {
            setCheckout(fresh);
            setPayment(latest);
            setConfirmationMode(mode);
            setStage("confirmation");
            return;
          }
        } catch {
          // Fall through to the error screen with the original message.
        }

        setCheckout(target);
        setPaymentError(
          err instanceof ApiError || err instanceof Error ? err.message : "Could not start the payment.",
        );
        setStage("payment-error");
      } finally {
        setStartingPayment(false);
      }
    },
    [goToOrders, router],
  );

  // Returning from Flutterwave (paid=1) or from a "Pay now" link reopens this
  // checkout. The API always verifies the transaction before we trust it.
  useEffect(() => {
    if (!resumeRef || !ready || !customer) return;
    if (loadedRef.current === resumeRef) return;
    loadedRef.current = resumeRef;

    let cancelled = false;
    setResuming(true);
    setError(null);
    setPaymentError(null);

    (async () => {
      try {
        let fresh = await customerApi.getCheckout(resumeRef);
        if (cancelled) return;
        setCheckout(fresh);

        if (fresh.status === "cancelled") {
          setStage("cancelled");
          return;
        }

        let latestPayment: Payment | null = null;

        // Let the API verify a returning redirect before reading the state.
        if (paidFlag) {
          try {
            const synced = await paymentsApi.sync(resumeRef);
            latestPayment = synced.payment;
            if (!cancelled) setPayment(latestPayment);
          } catch (err) {
            if (!cancelled) {
              setPaymentError(
                err instanceof ApiError ? err.message : "Could not confirm the payment yet. Try checking again.",
              );
            }
          }

          // Read the checkout again even if the sync call failed: the webhook
          // may already have marked it paid while the request was in flight.
          try {
            fresh = await customerApi.getCheckout(resumeRef);
            if (!cancelled) setCheckout(fresh);
          } catch {
            // Keep the checkout state loaded at the top of this block.
          }
        }

        if (fresh.paymentStatus === "paid" || fresh.paymentStatus === "partially_refunded") {
          goToOrders();
          return;
        }
        if (fresh.paymentStatus === "refunded") {
          try {
            const result = await paymentsApi.get(resumeRef);
            if (!cancelled) setPayment(result.payment);
          } catch {
            // The checkout summary is enough to show the final state.
          }
          setConfirmationMode("refunded");
          setStage("confirmation");
          return;
        }

        try {
          const result = await paymentsApi.get(resumeRef);
          if (result.payment) latestPayment = result.payment;
          if (!cancelled) setPayment(latestPayment);
        } catch {
          // No payment has been started for this checkout yet.
        }

        if (cancelled) return;
        if (fresh.status === "cancelled") {
          setStage("cancelled");
          return;
        }

        const mode = confirmationModeFor(fresh, latestPayment);
        if (mode === "paid") {
          goToOrders();
          return;
        }
        if (mode === "refunded") {
          setConfirmationMode(mode);
          setStage("confirmation");
          return;
        }
        if (mode === "processing") {
          // A cancelled/failed return may not have a verifiable transaction yet.
          // Keep the order safe and let the customer reopen the payment page.
          if (returnedUnsuccessful) {
            setPaymentError("Flutterwave did not complete this payment. You can try again.");
            setStage("method");
            return;
          }
          setConfirmationMode(mode);
          setStage("confirmation");
          return;
        }

        // A terminal failure returns to the payment screen with the provider's
        // message; an unfinished hosted link can be reopened from there.
        if (latestPayment?.status === "failed" && !cancelled) {
          setPaymentError(
            latestPayment.failureMessage || "The payment was not completed. You can try again.",
          );
        }

        setStage("method");
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Could not load this checkout.");
        }
      } finally {
        if (!cancelled) setResuming(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [resumeRef, ready, customer, paidFlag, returnedUnsuccessful, goToOrders]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!groups.length) return;
    setSubmitting(true);
    try {
      const result = await customerApi.createOrder({
        items: groups.flatMap((group) =>
          group.items.map((item) => ({ productId: item.productId, size: item.size, quantity: item.qty })),
        ),
        fulfilment: method,
        contact: {
          name: contact.name.trim(),
          phone: contact.phone.trim(),
          ...(contact.email.trim() ? { email: contact.email.trim() } : {}),
        },
        ...(method === "delivery"
          ? {
              deliveryAddress: {
                line1: address.line1.trim(),
                city: address.city.trim(),
                notes: address.notes.trim() || undefined,
              },
            }
          : {}),
        ...(promoCode.trim() ? { promoCode: promoCode.trim() } : {}),
      });

      const reference = result.checkout?.reference ?? result.orders[0]?.checkoutRef;
      if (!reference) throw new Error("The order was created but no checkout reference was returned.");

      // The order and its stock reservation now live on the server; the local
      // cart has done its job even if the payment is declined.
      setOrders(result.orders);
      clear();

      // Keep the checkout reference in the URL so a refresh or a Flutterwave
      // redirect reopens the same payment instead of an empty cart.
      loadedRef.current = reference;
      router.replace(`/checkout?ref=${encodeURIComponent(reference)}`);

      const target = result.checkout ?? (await customerApi.getCheckout(reference));
      setCheckout(target);
      setPayment(null);
      setStage("method");
    } catch (err) {
      setError(err instanceof ApiError || err instanceof Error ? err.message : "Could not place your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function checkStatus() {
    if (!checkout) return;
    setChecking(true);
    setPaymentError(null);
    try {
      const synced = await paymentsApi.sync(checkout.reference);
      const fresh = await customerApi.getCheckout(checkout.reference);
      setPayment(synced.payment);
      setCheckout(fresh);

      if (fresh.status === "cancelled") {
        setStage("cancelled");
        return;
      }

      const mode = confirmationModeFor(fresh, synced.payment);
      if (mode === "paid") {
        goToOrders();
        return;
      }
      if (mode === "refunded") {
        setConfirmationMode(mode);
        setStage("confirmation");
        return;
      }

      if (mode === "processing") {
        setConfirmationMode(mode);
        setStage("confirmation");
        return;
      }

      // A failed or unfinished hosted payment returns to the payment screen.
      // Unfinished links can be reopened; a terminal failure starts a new one.
      if (synced.payment.status === "failed") {
        setPaymentError(
          synced.payment.failureMessage || "The payment was not completed. You can try again.",
        );
      }

      setStage("method");
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setStage("method");
        return;
      }
      setPaymentError(err instanceof ApiError ? err.message : "Could not check the payment status yet.");
    } finally {
      setChecking(false);
    }
  }

  async function cancelCheckout() {
    if (!checkout) return;
    setCancelling(true);
    setPaymentError(null);
    try {
      const updated = await customerApi.cancelCheckout(checkout.reference);
      setCheckout(updated);
      setStage("cancelled");
    } catch (err) {
      setPaymentError(err instanceof ApiError ? err.message : "Could not cancel this checkout.");
    } finally {
      setCancelling(false);
    }
  }

  const delivery = method === "delivery" ? DELIVERY_FEE : 0;
  const availableCredits = customer?.promoCredits ?? 0;
  const credits = quoteCredits(
    availableCredits,
    groups.map((group) => ({
      id: group.shop.id,
      subtotal: group.subtotal,
      creditValue: group.shop.creditValue,
    })),
  );
  const total = Math.max(0, subtotal + delivery - credits.discount);
  const activeCheckout = checkout;
  const activeOrders = activeCheckout?.orders ?? orders;
  const reference = activeCheckout?.reference ?? resumeRef ?? activeOrders[0]?.checkoutRef ?? "";

  if (!ready) return <p className="py-16 text-sm text-muted">Loading…</p>;

  if (!session) {
    const promoFromUrl = searchParams.get("promo");
    const nextPath = resumeRef
      ? `/checkout?ref=${encodeURIComponent(resumeRef)}`
      : promoFromUrl
        ? `/checkout?promo=${encodeURIComponent(promoFromUrl)}`
        : "/checkout";
    return (
      <div className="max-w-md rounded-2xl bg-surface p-6">
        <h2 className="text-sm font-bold">Sign in to check out</h2>
        <p className="mt-2 text-xs text-muted">
          Orders are tied to your GadgetBazar account so you can track and cancel them. Your cart is saved on this device.
        </p>
        <div className="mt-5 flex gap-3">
          <Link href={`/login?next=${encodeURIComponent(nextPath)}`} className="rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">Sign in</Link>
          <Link href={`/login?mode=register&next=${encodeURIComponent(nextPath)}`} className="rounded-full border border-ink px-6 py-2.5 text-xs font-semibold hover:bg-ink hover:text-white">Create account</Link>
        </div>
      </div>
    );
  }

  if (session.role !== "customer")
    return (
      <div className="max-w-md rounded-2xl bg-surface p-6">
        <h2 className="text-sm font-bold">Customer account required</h2>
        <p className="mt-2 text-xs text-muted">You are signed in as the store owner. Sign in with a customer account to place orders.</p>
        <Link href="/seller" className="mt-5 inline-block rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">Go to store dashboard</Link>
      </div>
    );

  if (resuming || (resumeRef && !activeCheckout && !error))
    return <p className="py-16 text-sm text-muted">Loading checkout {resumeRef}…</p>;

  if (resumeRef && error && !activeCheckout)
    return (
      <div className="max-w-xl rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="text-sm font-bold text-red-700">Could not open this checkout</h2>
        <p className="mt-2 text-xs text-red-700">{error}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/account/orders" className="rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">View my orders</Link>
          <Link href="/collection" className="rounded-full border border-ink px-6 py-2.5 text-xs font-semibold hover:bg-ink hover:text-white">Keep shopping</Link>
        </div>
      </div>
    );

  if (stage === "cancelled")
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-black/10 bg-white p-6 text-center shadow-[0_24px_70px_-48px_rgba(28,28,28,0.45)] sm:p-9">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-100 text-red-700">
          <CreditCardIcon className="size-8" />
        </div>
        <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Checkout cancelled</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight">Order cancelled</h2>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted">
          {reference ? `Checkout ${reference} was cancelled and the reserved items were released.` : "This checkout was cancelled and any reserved items were released."}
          {activeCheckout?.paymentStatus === "refunded" || activeCheckout?.paymentStatus === "partially_refunded"
            ? " Any payment has been refunded."
            : ""}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/account/orders" className="rounded-full bg-brand px-7 py-3 text-xs font-semibold text-white hover:bg-brand-dark">View my orders</Link>
          <Link href="/collection" className="rounded-full border border-ink px-7 py-3 text-xs font-semibold hover:bg-ink hover:text-white">Keep shopping</Link>
        </div>
      </div>
    );

  if (stage === "confirmation")
    return (
      <CheckoutConfirmation
        checkout={activeCheckout}
        orders={activeOrders}
        payment={payment}
        mode={confirmationMode}
        onCheckStatus={checkStatus}
        checking={checking}
        error={paymentError}
      />
    );

  if (stage === "method" && activeCheckout)
    return (
      <CheckoutPaymentMethod
        checkout={activeCheckout}
        payment={payment}
        starting={startingPayment}
        error={paymentError}
        cancelLabel="Cancel order and release items"
        cancelling={cancelling}
        onContinue={(method) => startPayment(activeCheckout, method)}
        onCancel={cancelCheckout}
      />
    );

  if (stage === "payment-error" && activeCheckout)
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-black/10 bg-white p-6 shadow-[0_24px_70px_-48px_rgba(28,28,28,0.45)] sm:p-9">
        <div className="flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <LockIcon className="size-7" />
        </div>
        <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Order placed</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight">Payment needs attention</h2>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Checkout <span className="font-semibold text-ink">{activeCheckout.reference}</span> is reserved, but the payment could not be completed.
        </p>
        {paymentError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-700">{paymentError}</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setPaymentError(null);
              setStage("method");
            }}
            className="rounded-full bg-brand px-7 py-3 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            Try payment again
          </button>
          <Link href={`/account/orders/${encodeURIComponent(activeCheckout.reference)}`} className="rounded-full border border-ink px-7 py-3 text-xs font-semibold hover:bg-ink hover:text-white">
            View order
          </Link>
        </div>
        <button
          type="button"
          onClick={cancelCheckout}
          disabled={cancelling}
          className="mt-4 text-[11px] font-semibold text-red-600 underline disabled:opacity-50"
        >
          {cancelling ? "Cancelling…" : "Cancel this checkout"}
        </button>
      </div>
    );

  if (loading) return <p className="py-16 text-sm text-muted">Loading…</p>;

  if (!groups.length)
    return (
      <div className="py-16">
        <p className="text-sm text-muted">Your cart is empty.</p>
        <Link href="/collection" className="mt-5 inline-block rounded-full bg-brand px-7 py-3 text-xs font-semibold text-white hover:bg-brand-dark">Browse gadgets</Link>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[1fr_340px]">
      <div className="space-y-8">
        <fieldset className="space-y-3">
          <legend className="mb-3 text-sm font-bold">Contact</legend>
          <input required name="name" autoComplete="name" placeholder="Full name" aria-label="Full name"
            value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} className={input} />
          <input required name="phone" type="tel" autoComplete="tel" placeholder="Phone number" aria-label="Phone number"
            value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} className={input} />
          <input required name="email" type="email" autoComplete="email" placeholder="Email (optional)" aria-label="Email"
            value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} className={input} />
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-bold">How do you want to get your items?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {([
              [
                "pickup",
                "Pick up at our store",
                `Free. Collect your items at ${groups[0]?.shop.name ?? "GadgetBazar"}${groups[0]?.shop.doorNumber ? `, Store ${groups[0].shop.doorNumber}` : ""}.`,
              ],
              ["delivery", "Delivery to your address", `${money(DELIVERY_FEE)} total for this order.`],
            ] as const).map(([value, title, description]) => (
              <label key={value} className={`cursor-pointer rounded-xl border p-4 text-xs transition-colors ${method === value ? "border-brand bg-brand/5" : "border-black/15"}`}>
                <input type="radio" name="method" value={value} checked={method === value} onChange={() => setMethod(value)} className="sr-only" />
                <span className="block font-semibold">{title}</span>
                <span className="mt-1 block text-muted">{description}</span>
              </label>
            ))}
          </div>
          {method === "delivery" && (
            <div className="mt-3 space-y-3">
              <input required value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                placeholder="Street address" aria-label="Street address" className={input} />
              <input required value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })}
                placeholder="City" aria-label="City" className={input} />
              <textarea value={address.notes} onChange={(e) => setAddress({ ...address, notes: e.target.value })}
                rows={2} placeholder="Delivery notes (optional)" aria-label="Delivery notes" className={input} />
              <p className="text-[11px] text-muted">
                Your items are packed together at GadgetBazar and delivered to your address in one delivery.
              </p>
            </div>
          )}
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-sm font-bold">
            Promo code <span className="font-normal text-muted">(optional)</span>
          </legend>
          <input
            value={promoCode}
            onChange={(event) =>
              setPromoCode(event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16))
            }
            placeholder="Enter a friend's code"
            aria-label="Promo code"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            className={`${input} font-mono tracking-wider`}
          />
          <p className="mt-2 text-[11px] text-muted">
            You earn 1 credit for every {money(PROMO_CREDIT_UNIT)} of gadgets you buy, and using a friend&apos;s
            code also earns them 1 credit for every {money(PROMO_CREDIT_UNIT)} in your order, once your
            payment is confirmed. Credits start reducing your checkout once you have saved at least{" "}
            {CREDIT_REDEMPTION_THRESHOLD}.
          </p>
        </fieldset>

        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</p>}
      </div>

      <aside className="h-fit rounded-2xl bg-surface p-6">
        <h2 className="text-sm font-bold">Order summary</h2>
        <dl className="mt-4 space-y-2 text-xs">
          {groups.map((group, index) => {
            const groupDelivery = method === "delivery" && index === 0 ? DELIVERY_FEE : 0;
            return (
              <div key={group.shop.id} className="flex justify-between gap-3">
                <dt className="text-muted">
                  {group.shop.name}
                  {groupDelivery > 0 && (
                    <span className="ml-1 text-[10px] font-semibold text-brand-dark">+ delivery</span>
                  )}
                </dt>
                <dd>{money(group.subtotal + groupDelivery)}</dd>
              </div>
            );
          })}
          {method === "pickup" && (
            <div className="flex justify-between"><dt className="text-muted">Pickup</dt><dd>Free</dd></div>
          )}
          {credits.discount > 0 && (
            <div className="flex justify-between text-green-700">
              <dt>Promo credits ({credits.credits})</dt>
              <dd>−{money(credits.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-black/10 pt-3 text-sm font-bold"><dt>Total</dt><dd>{money(total)}</dd></div>
        </dl>
        <p className="mt-3 text-[11px] text-muted">
          {method === "delivery"
            ? "Your items are collected from GadgetBazar and delivered together, so the delivery fee is charged once."
            : "Collect your items from GadgetBazar at the store number shown on your confirmation."}
        </p>
        <p className="mt-2 text-[11px] text-muted">
          {credits.discount > 0
            ? "Your promo credits are applied automatically. The API confirms the exact discount when you place the order."
            : credits.needed > 0
              ? `You have ${availableCredits} credit${availableCredits === 1 ? "" : "s"}. Earn ${credits.needed} more to unlock a promo discount at checkout.`
              : "Credits are applied automatically at checkout."}
        </p>
        <p className="mt-2 flex items-start gap-1.5 text-[11px] text-muted">
          <LockIcon className="mt-0.5 size-3.5 shrink-0 text-green-700" />
          <span>On the next step you can pay by card on our secure card form, or with Mobile Money through Flutterwave. GadgetBazar never stores your full card number or PIN.</span>
        </p>
        {promoCode.trim() && (
          <p className="mt-3 rounded-lg bg-green-50 p-2 text-[11px] text-green-800">
            Promo code <span className="font-mono font-semibold">{promoCode.trim()}</span> will be applied when you
            place the order.
          </p>
        )}
        <button type="submit" disabled={submitting} className="mt-5 w-full rounded-full bg-brand py-3 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50">
          {submitting ? "Placing order…" : "Continue to payment"}
        </button>
      </aside>
    </form>
  );
}
