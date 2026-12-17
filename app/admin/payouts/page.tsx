"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CheckIcon, ClockIcon, LockIcon, PhoneIcon, ShieldIcon } from "../../components/Icons";
import { useAuth } from "../../lib/Auth";
import {
  ApiError,
  formatMoney,
  intouchApi,
  intouchMessage,
  maskPhone,
} from "../../lib/api";
import { ADMIN_EMAILS, isAdminSession } from "../../lib/admin";
import {
  intouchBalanceAmount,
  intouchPayoutReference,
  intouchRequestIdFromResponse,
  newIntouchRequestId,
} from "../../lib/intouch";

const MAX_PAYOUT_RWF = 10_000_000;
const HISTORY_KEY = "qadam:intouch:payouts";
const field =
  "w-full rounded-lg border border-black/15 px-4 py-3 text-xs outline-none transition-colors focus:border-brand";
const button =
  "inline-flex items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50";

type PayoutRecord = {
  id: string;
  phone: string;
  amount: number;
  reason: string;
  message: string;
  reference: string | null;
  requestId: string | null;
  createdAt: string;
};

function loadPayoutHistory(): PayoutRecord[] {
  if (typeof window === "undefined" || !window.localStorage) return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(HISTORY_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is PayoutRecord => {
      return (
        item &&
        typeof item === "object" &&
        typeof item.id === "string" &&
        typeof item.phone === "string" &&
        typeof item.amount === "number" &&
        typeof item.createdAt === "string"
      );
    });
  } catch {
    return [];
  }
}

function savePayoutHistory(records: PayoutRecord[]) {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(records.slice(0, 20)));
  } catch {
    // A full or disabled localStorage must not break a payout.
  }
}

export default function AdminPayoutsPage() {
  return <AdminPayoutsGate />;
}

function AdminPayoutsGate() {
  const router = useRouter();
  const { ready, session, signOut } = useAuth();

  if (!ready) {
    return (
      <main className="wrapper py-12">
        <div className="h-8 w-56 animate-pulse rounded bg-surface" />
        <div className="mt-8 h-72 animate-pulse rounded-3xl bg-surface" />
      </main>
    );
  }

  if (!session) {
    return (
      <main className="wrapper py-16">
        <div className="max-w-md rounded-2xl bg-surface p-6">
          <h1 className="text-lg font-bold">Admin sign in</h1>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Store payouts are restricted to the platform administrator. Sign in with the admin
            account to continue.
          </p>
          <Link
            href={`/login?next=${encodeURIComponent("/admin/payouts")}`}
            className="mt-5 inline-flex rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            Sign in
          </Link>
        </div>
      </main>
    );
  }

  if (!isAdminSession(session)) {
    return (
      <main className="wrapper py-16">
        <div className="max-w-lg rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="text-lg font-bold text-red-700">Admin access required</h1>
          <p className="mt-2 text-xs leading-relaxed text-red-700">
            You are signed in as <span className="font-semibold">{session.user.email}</span>. Only
            accounts on the admin allowlist can open the store payouts page.
          </p>
          {!ADMIN_EMAILS.length && (
            <p className="mt-3 rounded-xl bg-white/70 p-3 text-[11px] leading-relaxed text-red-700">
              Set <code className="font-semibold">NEXT_PUBLIC_ADMIN_EMAILS</code> to the admin
              account email(s), comma-separated, and restart the storefront.
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={session.role === "seller" ? "/seller" : "/account"}
              className="rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              Back to dashboard
            </Link>
            <button
              type="button"
              onClick={async () => {
                await signOut();
                router.push("/");
                router.refresh();
              }}
              className="rounded-full border border-ink px-6 py-2.5 text-xs font-semibold hover:bg-ink hover:text-white"
            >
              Sign out
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <PayoutDashboard
      email={session.user.email}
      backHref={session.role === "seller" ? "/seller" : "/account"}
      onSignOut={async () => {
        await signOut();
        router.push("/");
        router.refresh();
      }}
    />
  );
}

function PayoutDashboard({
  email,
  backHref,
  onSignOut,
}: {
  email: string;
  backHref: string;
  onSignOut: () => void | Promise<void>;
}) {
  const [history, setHistory] = useState<PayoutRecord[]>(() => loadPayoutHistory());
  const [balance, setBalance] = useState<number | null>(null);
  const [balanceState, setBalanceState] = useState<"loading" | "ready" | "error">("loading");
  const [balanceError, setBalanceError] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("Store payout");
  const [submitting, setSubmitting] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PayoutRecord | null>(null);
  const requestIdRef = useRef<string | null>(null);

  const loadBalance = useCallback(async () => {
    setBalanceState("loading");
    setBalanceError(null);
    try {
      const data = await intouchApi.balance();
      const value = intouchBalanceAmount(data);
      if (value === null) throw new Error("IntouchPay did not return an account balance.");
      setBalance(value);
      setBalanceState("ready");
    } catch (err) {
      setBalanceError(err instanceof ApiError ? err.message : "Could not load the IntouchPay balance.");
      setBalanceState("error");
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadBalance();
  }, [loadBalance]);

  const amountNumber = Number(amount);
  const amountValid =
    Number.isInteger(amountNumber) && amountNumber > 0 && amountNumber <= MAX_PAYOUT_RWF;
  const phoneValid = phone.trim().length >= 6;
  const insufficient = balance !== null && amountValid && amountNumber > balance;
  const balanceAfter = balance !== null && amountValid ? balance - amountNumber : null;
  const canSubmit = !submitting && !insufficient;

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setReceipt(null);

    if (!phoneValid) {
      setFormError("Enter the store owner's mobile money number.");
      return;
    }
    if (!amountValid) {
      setFormError(`Enter a whole RWF amount between 1 and ${MAX_PAYOUT_RWF.toLocaleString("en-US")}.`);
      return;
    }
    if (insufficient) {
      setFormError("This amount is higher than the available IntouchPay balance.");
      return;
    }

    if (!reviewing) {
      setReviewing(true);
      return;
    }

    setSubmitting(true);
    // Keep the same id while a request is ambiguous, so a retry after a timeout
    // is sent with the id that IntouchPay already knows about.
    const requestId =
      requestIdRef.current ?? newIntouchRequestId(`payout:${Date.now()}:${Math.random()}`, 1);
    requestIdRef.current = requestId;

    try {
      const data = await intouchApi.requestDeposit({
        amount: amountNumber,
        phone: phone.trim(),
        reason: reason.trim() || "Store payout",
        requesttransactionid: requestId,
      });

      const record: PayoutRecord = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        phone: phone.trim(),
        amount: amountNumber,
        reason: reason.trim() || "Store payout",
        message: intouchMessage(data, "Payout sent to the store owner."),
        reference: intouchPayoutReference(data),
        requestId: intouchRequestIdFromResponse(data) ?? requestId,
        createdAt: new Date().toISOString(),
      };

      const next = [record, ...history].slice(0, 20);
      setHistory(next);
      savePayoutHistory(next);
      setReceipt(record);
      setReviewing(false);
      setAmount("");
      requestIdRef.current = null;
      await loadBalance();
    } catch (err) {
      const ambiguous =
        err instanceof ApiError && (err.status === 0 || err.status === 502 || err.status === 504);
      if (!ambiguous) requestIdRef.current = null;
      setReviewing(false);
      const message =
        err instanceof ApiError
          ? err.message
          : "Could not send this payout. Check the IntouchPay balance before trying again.";
      setFormError(
        ambiguous
          ? `${message} The payout may still have reached IntouchPay, so check the balance before retrying.`
          : message,
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="wrapper py-8 md:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted">Admin · IntouchPay</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Store payouts</h1>
          <p className="mt-1 text-xs text-muted">
            Signed in as {email} · Send store earnings from the platform&apos;s IntouchPay balance.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/revenue"
            className="rounded-full border border-black/15 px-5 py-2 text-xs font-semibold transition-colors hover:border-brand hover:text-brand"
          >
            Revenue report
          </Link>
          <Link
            href={backHref}
            className="rounded-full border border-black/15 px-5 py-2 text-xs font-semibold transition-colors hover:border-brand hover:text-brand"
          >
            Back to dashboard
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            className="rounded-full border border-black/15 px-5 py-2 text-xs font-semibold transition-colors hover:border-brand hover:text-brand"
          >
            Sign out
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <section className="rounded-3xl border border-black/10 bg-white p-5 shadow-[0_24px_70px_-48px_rgba(28,28,28,0.45)] sm:p-7">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-brand-dark">
              <PhoneIcon className="size-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold tracking-tight">Send money to the store owner</h2>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">
                Enter the store owner&apos;s MTN Mobile Money number and the amount to pay. IntouchPay
                sends the money from the platform&apos;s float immediately.
              </p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <label className="block text-xs font-semibold">
              Store owner mobile money number
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setReviewing(false);
                  requestIdRef.current = null;
                }}
                placeholder="e.g. 0788 123 456"
                className={`${field} mt-2`}
                required
              />
              <span className="mt-1 block text-[10px] font-normal leading-relaxed text-muted">
                Local Rwandan numbers get +250 automatically.
              </span>
            </label>

            <label className="block text-xs font-semibold">
              Amount (RWF)
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_PAYOUT_RWF}
                step={1}
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value);
                  setReviewing(false);
                  requestIdRef.current = null;
                }}
                placeholder="e.g. 25000"
                className={`${field} mt-2`}
                required
              />
              <span className="mt-1 block text-[10px] font-normal leading-relaxed text-muted">
                Whole RWF only. The store owner receives this amount.
              </span>
            </label>

            <label className="block text-xs font-semibold">
              Reason (optional)
              <input
                type="text"
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  setReviewing(false);
                  requestIdRef.current = null;
                }}
                maxLength={160}
                placeholder="Store payout"
                className={`${field} mt-2`}
              />
            </label>

            <div className="rounded-2xl bg-surface/70 p-4 text-xs">
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted">Store owner receives</span>
                <span className="font-bold">
                  {amountValid ? formatMoney(amountNumber, "RWF") : "—"}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3">
                <span className="text-muted">Balance after payout</span>
                <span className={`font-semibold ${insufficient ? "text-red-600" : ""}`}>
                  {balanceAfter !== null ? formatMoney(balanceAfter, "RWF") : "—"}
                </span>
              </div>
            </div>

            {insufficient && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-[11px] text-red-700">
                This payout is higher than the available IntouchPay balance.
              </p>
            )}
            {formError && (
              <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-[11px] leading-relaxed text-red-700">
                {formError}
              </p>
            )}
            {receipt && (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-4 text-[11px] leading-relaxed text-green-800">
                <p className="flex items-center gap-2 font-semibold">
                  <CheckIcon className="size-4" />
                  Payout sent
                </p>
                <p className="mt-1">{receipt.message}</p>
                <p className="mt-1">
                  {formatMoney(receipt.amount, "RWF")} to {maskPhone(receipt.phone)}
                  {receipt.reference ? ` · Reference ${receipt.reference}` : ""}
                </p>
              </div>
            )}

            {reviewing && (
              <div className="rounded-2xl border border-brand/30 bg-brand/5 p-4 text-[11px] leading-relaxed">
                <p className="font-semibold text-ink">Review this payout</p>
                <dl className="mt-3 space-y-1.5">
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Store owner number</dt>
                    <dd className="font-semibold">{phone.trim()}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Amount</dt>
                    <dd className="font-semibold">{formatMoney(amountNumber, "RWF")}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Reason</dt>
                    <dd className="font-semibold">{reason.trim() || "Store payout"}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted">Balance after</dt>
                    <dd className="font-semibold">
                      {balanceAfter !== null ? formatMoney(balanceAfter, "RWF") : "—"}
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => setReviewing(false)}
                  className="mt-3 text-[10px] font-semibold text-brand-dark underline"
                >
                  Edit details
                </button>
              </div>
            )}

            <button type="submit" disabled={!canSubmit} className={`${button} w-full py-3.5`}>
              {submitting ? (
                <>
                  <span className="size-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />
                  Sending payout…
                </>
              ) : (
                <>
                  <LockIcon className="size-4" />
                  {reviewing
                    ? `Confirm and send ${formatMoney(amountNumber, "RWF")}`
                    : amountValid
                      ? `Review ${formatMoney(amountNumber, "RWF")} payout`
                      : "Review payout"}
                </>
              )}
            </button>

            <p className="flex items-start gap-2 text-[10px] leading-relaxed text-muted">
              <ShieldIcon className="mt-0.5 size-3.5 shrink-0 text-green-700" />
              <span>
                This calls IntouchPay&apos;s deposit endpoint. Confirm the store owner&apos;s number before
                sending, because a completed payout cannot be reversed from this page.
              </span>
            </p>
          </form>
        </section>

        <aside className="space-y-4">
          <section className="rounded-3xl border border-black/10 bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted">
                  Available on IntouchPay
                </p>
                <p className="mt-1 text-[11px] text-muted">Platform float for store payouts</p>
              </div>
              <span className="flex size-9 items-center justify-center rounded-xl bg-white text-brand shadow-sm">
                <ShieldIcon className="size-4" />
              </span>
            </div>

            {balanceState === "loading" ? (
              <div className="mt-5 h-9 w-40 animate-pulse rounded bg-white/70" />
            ) : (
              <p className="mt-5 text-3xl font-bold tracking-tight">
                {balance !== null ? formatMoney(balance, "RWF") : "—"}
              </p>
            )}

            {balanceError && (
              <p role="alert" className="mt-3 rounded-xl bg-red-50 p-3 text-[10px] leading-relaxed text-red-700">
                {balanceError}
              </p>
            )}

            <button
              type="button"
              onClick={() => void loadBalance()}
              disabled={balanceState === "loading"}
              className="mt-4 inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-[11px] font-semibold transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
            >
              <ClockIcon className="size-3.5" />
              {balanceState === "loading" ? "Refreshing…" : "Refresh balance"}
            </button>
          </section>

          <section className="rounded-3xl border border-black/10 bg-white p-5 text-[11px] leading-relaxed text-muted sm:p-6">
            <p className="flex items-center gap-2 text-xs font-semibold text-ink">
              <LockIcon className="size-4 text-green-700" />
              Admin only
            </p>
            <p className="mt-2">
              Access is limited to the emails in <code>NEXT_PUBLIC_ADMIN_EMAILS</code>. This is a
              frontend allowlist on top of the normal account login.
            </p>
          </section>
        </aside>
      </div>

      <section className="mt-6 rounded-3xl border border-black/10 bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold">Recent payouts</h2>
          <span className="text-[10px] text-muted">Saved on this browser</span>
        </div>

        {history.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead className="text-[10px] uppercase tracking-wide text-muted">
                <tr>
                  <th className="pb-2 font-semibold">Sent</th>
                  <th className="pb-2 font-semibold">Store owner</th>
                  <th className="pb-2 font-semibold">Amount</th>
                  <th className="pb-2 font-semibold">Reason</th>
                  <th className="pb-2 font-semibold">Reference</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {history.slice(0, 10).map((record) => (
                  <tr key={record.id}>
                    <td className="py-2.5 text-muted">{new Date(record.createdAt).toLocaleString()}</td>
                    <td className="py-2.5 font-semibold">{maskPhone(record.phone)}</td>
                    <td className="py-2.5 font-semibold">{formatMoney(record.amount, "RWF")}</td>
                    <td className="py-2.5 text-muted">{record.reason}</td>
                    <td className="py-2.5 text-muted">{record.reference ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-xs text-muted">No payouts have been sent from this browser yet.</p>
        )}
      </section>
    </main>
  );
}
