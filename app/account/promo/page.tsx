"use client";

import { useEffect, useState } from "react";
import AccountShell from "../../components/AccountShell";
import { useAuth } from "../../lib/Auth";
import { customerApi, money, type PromoSummary } from "../../lib/api";

const button =
  "rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50";
const secondary =
  "rounded-full border border-ink px-5 py-2.5 text-xs font-semibold hover:bg-ink hover:text-white disabled:opacity-50";

export default function PromoPage() {
  return (
    <AccountShell role="customer" title="Promo credits" active="/account/promo">
      <PromoAccount />
    </AccountShell>
  );
}

function PromoAccount() {
  const { customer, ready } = useAuth();
  const [promo, setPromo] = useState<PromoSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!ready || !customer) return;
    customerApi
      .getPromo()
      .then(setPromo)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load your promo code."))
      .finally(() => setLoading(false));
  }, [ready, customer]);

  async function copyCode() {
    if (!promo?.promoCode) return;
    try {
      await navigator.clipboard.writeText(promo.promoCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy the code. Select it and copy manually.");
    }
  }

  async function shareCode() {
    if (!promo?.promoCode) return;
    const link = `${window.location.origin}/checkout?promo=${encodeURIComponent(promo.promoCode)}`;
    const text = `Use my Devicetechmart promo code ${promo.promoCode} at checkout: ${link}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Devicetechmart promo code", text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Sharing was dismissed; no error needs to be shown.
    }
  }

  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;
  if (!promo) return <p className="rounded-xl bg-red-50 p-4 text-xs text-red-600">{error ?? "Promo code not available."}</p>;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <section className="rounded-2xl border border-black/10 p-6 sm:p-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted">Your personal code</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="rounded-xl bg-surface px-4 py-2 font-mono text-2xl font-bold tracking-[0.18em] text-ink">
              {promo.promoCode}
            </span>
            <span className="rounded-full bg-brand/10 px-3 py-1 text-[11px] font-semibold text-brand-dark">
              {promo.credits} credit{promo.credits === 1 ? "" : "s"}
            </span>
          </div>
          <p className="mt-2 text-[11px] font-semibold text-brand-dark">
            {promo.credits >= promo.threshold
              ? "Discount unlocked — your credits are applied automatically at checkout."
              : `${promo.threshold - promo.credits} more credit${promo.threshold - promo.credits === 1 ? "" : "s"} to unlock a checkout discount.`}
          </p>
          <p className="mt-4 max-w-xl text-xs leading-relaxed text-muted">
            Every purchase earns credits. Buy {money(promo.unit)} of gadgets yourself and you earn 1 credit;
            when a friend uses your code, you also earn 1 credit for every {money(promo.unit)} of gadgets in
            their order. The number of credits increases proportionally to the total value of the products
            purchased — for example, a {money(promo.unit)} order earns 1 credit and a{" "}
            {money(promo.unit * 2)} order earns 2 credits. Credits are added after payment is confirmed,
            so keep shopping, keep recommending and keep engaging.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={copyCode} disabled={!promo.promoCode} className={button}>
              {copied ? "Copied!" : "Copy code"}
            </button>
            <button type="button" onClick={shareCode} disabled={!promo.promoCode} className={secondary}>
              Share with a friend
            </button>
          </div>
          {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</p>}
        </section>

        <section className="rounded-2xl border border-black/10 p-6">
          <h2 className="text-sm font-bold">Credit history</h2>
          {promo.history.length === 0 ? (
            <p className="mt-3 text-xs text-muted">
              No credits yet. Once a friend uses your code and their payment is confirmed, the credit will appear here.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-black/10">
              {promo.history.map((entry) => (
                <li key={entry.id} className="flex items-center justify-between gap-4 py-3 text-xs">
                  <div>
                    <p className="font-semibold">
                      {entry.kind === "earned" ? "Credit earned" : "Credit reversed"}
                      {entry.checkoutRef ? ` · ${entry.checkoutRef}` : ""}
                    </p>
                    <p className="mt-0.5 text-muted">
                      {entry.note || "Promo code activity"} · {new Date(entry.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-mono text-sm font-bold ${
                      entry.kind === "earned" ? "text-green-700" : "text-red-600"
                    }`}
                  >
                    {entry.kind === "earned" ? "+" : "−"}
                    {entry.amount}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <aside className="h-fit space-y-4 rounded-2xl bg-surface p-6">
        <h2 className="text-sm font-bold">How it works</h2>
        <ol className="space-y-3 text-xs leading-relaxed text-muted">
          <li>
            <span className="font-semibold text-ink">1. Shop for yourself.</span> Every {money(promo.unit)} of
            gadgets you buy earns you 1 credit.
          </li>
          <li>
            <span className="font-semibold text-ink">2. Share your code.</span> Send your code to a friend who
            wants to shop on Devicetechmart. They enter it in the promo-code box before paying.
          </li>
          <li>
            <span className="font-semibold text-ink">3. You earn credits.</span> You get 1 credit for every{" "}
            {money(promo.unit)} from your own purchases and from each friend&apos;s order. Credits grow in
            proportion to the total value of the products purchased, and are added after payment is
            confirmed. Save {promo.threshold} credits to unlock a discount at checkout.
          </li>
        </ol>
        <p className="rounded-xl bg-white/80 p-3 text-[11px] leading-relaxed text-muted">
          <span className="font-semibold text-ink">Spending credits:</span> save at least{" "}
          {promo.threshold} credits and your balance is applied automatically at checkout. Devicetechmart sets
          what one credit is worth, credits are applied to your cart at checkout, and delivery is never
          discounted. Cancelling or refunding an order returns the credits you used.
        </p>
        <p className="border-t border-black/10 pt-4 text-[11px] leading-relaxed text-muted">
          A credit earned from an order is reversed if that order is refunded in full. You cannot use
          your own code.
        </p>
      </aside>
    </div>
  );
}
