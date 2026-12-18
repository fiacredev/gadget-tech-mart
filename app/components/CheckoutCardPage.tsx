"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../lib/Auth";
import {
  ApiError,
  customerApi,
  paymentsApi,
  type Checkout,
  type Payment,
  type PaymentOptions,
} from "../lib/api";
import CheckoutCardPayment from "./CheckoutCardPayment";
import { CreditCardIcon } from "./Icons";

const OPEN_PAYMENT_STATUSES: Payment["status"][] = [
  "requires_payment_method",
  "requires_confirmation",
  "requires_action",
  "processing",
];

// Client side of the dedicated card page (/checkout/card?ref=...). It loads the
// reserved checkout, the server's card quote, and hands the form to
// CheckoutCardPayment.
export default function CheckoutCardPage() {
  const { ready, session, customer } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const reference = (searchParams.get("ref") ?? "").trim();

  const [checkout, setCheckout] = useState<Checkout | null>(null);
  const [options, setOptions] = useState<PaymentOptions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const loadedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!ready || !session || session.role !== "customer") return;
    if (!reference) return;
    if (loadedRef.current === reference) return;
    loadedRef.current = reference;

    let cancelled = false;

    (async () => {
      try {
        const [fresh, existing] = await Promise.all([
          customerApi.getCheckout(reference),
          paymentsApi.get(reference).catch(() => null),
        ]);
        if (cancelled) return;

        if (fresh.paymentStatus === "paid" || fresh.paymentStatus === "partially_refunded") {
          router.replace("/account/orders");
          return;
        }

        // A card attempt that is waiting on the bank's 3-D Secure page can be
        // reopened instead of starting a second charge.
        const resumeUrl = existing?.payment?.providerRedirectUrl;
        if (
          existing?.payment?.method === "card" &&
          OPEN_PAYMENT_STATUSES.includes(existing.payment.status) &&
          resumeUrl
        ) {
          window.location.assign(resumeUrl);
          return;
        }

        setCheckout(fresh);

        try {
          const quote = await paymentsApi.options(reference);
          if (!cancelled) setOptions(quote);
        } catch {
          // The quote only drives the displayed amount; the charge itself is
          // always computed on the server.
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Could not load this checkout.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [ready, session, reference, router]);

  const goToConfirmation = useCallback(
    (status: "succeeded" | "processing") => {
      if (!checkout) return;
      // Reuse the checkout page's verification/confirmation flow. The API syncs
      // the transaction with Flutterwave before trusting it.
      const paid = status === "succeeded" ? "1" : "0";
      router.replace(`/checkout?ref=${encodeURIComponent(checkout.reference)}&paid=${paid}`);
    },
    [checkout, router],
  );

  const cancelCheckout = useCallback(async () => {
    if (!checkout) return;
    setCancelling(true);
    setError(null);
    try {
      await customerApi.cancelCheckout(checkout.reference);
      router.replace(`/checkout?ref=${encodeURIComponent(checkout.reference)}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not cancel this checkout.");
    } finally {
      setCancelling(false);
    }
  }, [checkout, router]);

  if (!ready) return <p className="py-16 text-sm text-muted">Loading…</p>;

  if (!session) {
    const nextPath = reference ? `/checkout/card?ref=${encodeURIComponent(reference)}` : "/checkout/card";
    return (
      <div className="max-w-md rounded-2xl bg-surface p-6">
        <h2 className="text-sm font-bold">Sign in to pay by card</h2>
        <p className="mt-2 text-xs text-muted">
          Orders are tied to your Devicetechmart account so you can track and cancel them. Your card details are
          never stored.
        </p>
        <div className="mt-5 flex gap-3">
          <Link href={`/login?next=${encodeURIComponent(nextPath)}`} className="rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">Sign in</Link>
          <Link href={`/login?mode=register&next=${encodeURIComponent(nextPath)}`} className="rounded-full border border-ink px-6 py-2.5 text-xs font-semibold hover:bg-ink hover:text-white">Create account</Link>
        </div>
      </div>
    );
  }

  if (session.role !== "customer") {
    return (
      <div className="max-w-md rounded-2xl bg-surface p-6">
        <h2 className="text-sm font-bold">Customer account required</h2>
        <p className="mt-2 text-xs text-muted">You are signed in as the store owner. Sign in with a customer account to place orders.</p>
        <Link href="/seller" className="mt-5 inline-block rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">Go to store dashboard</Link>
      </div>
    );
  }

  if (!reference) {
    return (
      <div className="max-w-xl rounded-2xl border border-black/10 bg-white p-6">
        <h2 className="text-sm font-bold">No checkout selected</h2>
        <p className="mt-2 text-xs text-muted">
          Start a checkout first, then choose card payment on the payment step.
        </p>
        <Link href="/cart" className="mt-5 inline-block rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">
          Go to cart
        </Link>
      </div>
    );
  }

  if (loading) return <p className="py-16 text-sm text-muted">Loading checkout {reference}…</p>;

  if (error && !checkout) {
    return (
      <div className="max-w-xl rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="text-sm font-bold text-red-700">Could not open this checkout</h2>
        <p className="mt-2 text-xs text-red-700">{error}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/account/orders" className="rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">View my orders</Link>
          <Link href="/checkout" className="rounded-full border border-ink px-6 py-2.5 text-xs font-semibold hover:bg-ink hover:text-white">Back to checkout</Link>
        </div>
      </div>
    );
  }

  if (!checkout) return null;

  if (checkout.status === "cancelled") {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-black/10 bg-white p-6 text-center shadow-[0_24px_70px_-48px_rgba(28,28,28,0.45)] sm:p-9">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-red-100 text-red-700">
          <CreditCardIcon className="size-8" />
        </div>
        <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Checkout cancelled</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight">Order cancelled</h2>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-muted">
          Checkout {checkout.reference} was cancelled and the reserved items were released.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/account/orders" className="rounded-full bg-brand px-7 py-3 text-xs font-semibold text-white hover:bg-brand-dark">View my orders</Link>
          <Link href="/collection" className="rounded-full border border-ink px-7 py-3 text-xs font-semibold hover:bg-ink hover:text-white">Keep shopping</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-[11px] leading-relaxed text-red-700">
          {error}
        </p>
      )}
      <CheckoutCardPayment
        checkout={checkout}
        cardQuote={options?.card ?? null}
        testMode={options?.card?.testMode}
        customerEmail={checkout.contact.email || customer?.email}
        cancelLabel="Cancel order and release items"
        cancelling={cancelling}
        onPaid={goToConfirmation}
        onCancel={cancelCheckout}
      />
    </div>
  );
}
