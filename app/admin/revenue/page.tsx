"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../lib/Auth";
import { ADMIN_EMAILS, isAdminSession } from "../../lib/admin";
import { ApiError, adminApi, formatMoney, type AdminRevenue } from "../../lib/api";

const formatDay = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });

const formatSaleDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
    : "—";

export default function AdminRevenuePage() {
  return <AdminRevenueGate />;
}

function AdminRevenueGate() {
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
            Revenue reporting is restricted to the platform administrator. Sign in with an admin
            account to continue.
          </p>
          <Link
            href={`/login?next=${encodeURIComponent("/admin/revenue")}`}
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
      <AccessDenied
        email={session.user.email}
        onSignOut={async () => {
          await signOut();
          router.push("/");
          router.refresh();
        }}
      />
    );
  }

  return (
    <RevenueDashboard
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

function AccessDenied({ email, onSignOut }: { email: string; onSignOut: () => void | Promise<void> }) {
  return (
    <main className="wrapper py-16">
      <div className="max-w-lg rounded-2xl border border-red-200 bg-red-50 p-6">
        <h1 className="text-lg font-bold text-red-700">Admin access required</h1>
        <p className="mt-2 text-xs leading-relaxed text-red-700">
          You are signed in as <span className="font-semibold">{email}</span>. Only accounts on the
          admin allowlist can open the revenue report.
        </p>
        <p className="mt-3 rounded-xl bg-white/70 p-3 text-[11px] leading-relaxed text-red-700">
          Add this email to <code className="font-semibold">ADMIN_EMAILS</code> in the backend
          environment. The storefront fallback is <code className="font-semibold">NEXT_PUBLIC_ADMIN_EMAILS</code>.
        </p>
        {!ADMIN_EMAILS.length && (
          <p className="mt-2 text-[11px] leading-relaxed text-red-700">
            Neither allowlist currently contains any emails.
          </p>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            Back to store
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            className="rounded-full border border-ink px-6 py-2.5 text-xs font-semibold hover:bg-ink hover:text-white"
          >
            Sign out
          </button>
        </div>
      </div>
    </main>
  );
}

function RevenueDashboard({
  email,
  backHref,
  onSignOut,
}: {
  email: string;
  backHref: string;
  onSignOut: () => void | Promise<void>;
}) {
  const [data, setData] = useState<AdminRevenue | null>(null);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setDenied(false);
    setError(null);
    adminApi
      .revenue()
      .then((next) => setData(next))
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 403) {
          setDenied(true);
          return;
        }
        setError(err instanceof Error ? err.message : "Could not load the revenue report.");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return (
    <main className="wrapper py-8 md:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted">Admin · Revenue</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Revenue report</h1>
          <p className="mt-1 text-xs text-muted">
            Signed in as {email} · All-time completed sales, grouped by order date (UTC).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className="rounded-full border border-black/15 px-5 py-2 text-xs font-semibold transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
          >
            {loading ? "Refreshing…" : "Refresh"}
          </button>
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

      {denied ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-xs leading-relaxed text-red-700">
          <p className="text-sm font-bold">Admin access required</p>
          <p className="mt-2">
            The API rejected this request. Add {email} to{" "}
            <code className="font-semibold">ADMIN_EMAILS</code> in the backend environment, or use an
            account that is already on the allowlist.
          </p>
        </div>
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-xs leading-relaxed text-red-700">
          <p className="font-semibold">Could not load the revenue report.</p>
          <p className="mt-1">{error}</p>
          <button
            type="button"
            onClick={() => void load()}
            className="mt-4 rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
          >
            Try again
          </button>
        </div>
      ) : !data ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl bg-surface" />
            ))}
          </div>
          <div className="h-64 animate-pulse rounded-3xl bg-surface" />
          <div className="h-64 animate-pulse rounded-3xl bg-surface" />
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Total revenue",
                value: formatMoney(data.totals.revenue, data.currency),
                hint: "All time · goods + delivery fees",
              },
              {
                label: "Goods sold",
                value: formatMoney(data.totals.goods, data.currency),
                hint: `${data.totals.orders} completed order${data.totals.orders === 1 ? "" : "s"}`,
              },
              {
                label: "Delivery fees",
                value: formatMoney(data.totals.deliveryFees, data.currency),
                hint: `${data.totals.deliveryRuns} delivery run${data.totals.deliveryRuns === 1 ? "" : "s"}`,
              },
              {
                label: "Store with sales",
                value: String(data.totals.shops),
                hint: `${data.totals.days} day${data.totals.days === 1 ? "" : "s"} with activity`,
              },
            ].map((card) => (
              <div key={card.label} className="rounded-2xl bg-surface p-6">
                <p className="text-[11px] uppercase tracking-wide text-muted">{card.label}</p>
                <p className="mt-2 text-2xl font-bold">{card.value}</p>
                <p className="mt-1 text-[11px] text-muted">{card.hint}</p>
              </div>
            ))}
          </div>

          <section className="rounded-3xl border border-black/10 bg-white p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold">Store sales</h2>
                <p className="mt-1 text-[11px] text-muted">
                  Goods revenue from completed orders. Delivery fees are platform revenue and are not
                  attributed to the store.
                </p>
              </div>
              <span className="rounded-full bg-surface px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
                {data.shops.length} store{data.shops.length === 1 ? "" : "s"}
              </span>
            </div>

            {data.shops.length ? (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-xs">
                  <thead className="text-[10px] uppercase tracking-wide text-muted">
                    <tr>
                      <th className="pb-2 font-semibold">Store</th>
                      <th className="pb-2 font-semibold">Store number</th>
                      <th className="pb-2 font-semibold">MoMo code</th>
                      <th className="pb-2 font-semibold">Orders</th>
                      <th className="pb-2 font-semibold">Revenue</th>
                      <th className="pb-2 font-semibold">Last sale</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/10">
                    {data.shops.map((shop) => (
                      <tr key={shop.sellerId}>
                        <td className="py-3 font-semibold">{shop.name}</td>
                        <td className="py-3 text-muted">{shop.doorNumber || "—"}</td>
                        <td className="py-3 text-muted">{shop.payoutBankAccount || "—"}</td>
                        <td className="py-3">{shop.orders}</td>
                        <td className="py-3 font-semibold">{formatMoney(shop.revenue, data.currency)}</td>
                        <td className="py-3 text-muted">{formatSaleDate(shop.lastSaleAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 rounded-2xl bg-surface p-6 text-center text-xs text-muted">
                No completed sales yet.
              </p>
            )}
          </section>

          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold">Sales by day and store</h2>
                <p className="mt-1 text-[11px] text-muted">
                  Completed orders grouped by the day they were placed (UTC). Delivery fees appear on
                  the day the delivery run completed.
                </p>
              </div>
              <span className="rounded-full bg-surface px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
                {data.daily.length} day{data.daily.length === 1 ? "" : "s"}
              </span>
            </div>

            {data.daily.length ? (
              <div className="mt-4 space-y-4">
                {data.daily.map((day) => (
                  <article key={day.date} className="rounded-3xl border border-black/10 bg-white p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold">{formatDay(day.date)}</h3>
                        <p className="mt-1 text-[11px] text-muted">
                          {day.orders} completed order{day.orders === 1 ? "" : "s"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">{formatMoney(day.revenue, data.currency)}</p>
                        <p className="text-[10px] text-muted">
                          {formatMoney(day.goods, data.currency)} goods
                          {day.deliveryFees > 0
                            ? ` · ${formatMoney(day.deliveryFees, data.currency)} delivery`
                            : ""}
                        </p>
                      </div>
                    </div>

                    {day.sellers.length ? (
                      <div className="mt-4 overflow-x-auto">
                        <table className="w-full min-w-[520px] text-left text-xs">
                          <thead className="text-[10px] uppercase tracking-wide text-muted">
                            <tr>
                              <th className="pb-2 font-semibold">Store</th>
                              <th className="pb-2 font-semibold">Store number</th>
                              <th className="pb-2 font-semibold">MoMo code</th>
                              <th className="pb-2 font-semibold">Orders</th>
                              <th className="pb-2 text-right font-semibold">Amount sold</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-black/10">
                            {day.sellers.map((seller) => (
                              <tr key={seller.sellerId}>
                                <td className="py-2.5 font-semibold">{seller.name}</td>
                                <td className="py-2.5 text-muted">{seller.doorNumber || "—"}</td>
                                <td className="py-2.5 text-muted">{seller.payoutBankAccount || "—"}</td>
                                <td className="py-2.5">{seller.orders}</td>
                                <td className="py-2.5 text-right font-semibold">
                                  {formatMoney(seller.revenue, data.currency)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="mt-4 rounded-2xl bg-surface p-4 text-[11px] text-muted">
                        No goods sold on this day; only a completed delivery fee is counted.
                      </p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-2xl bg-surface p-10 text-center text-xs text-muted">
                No completed sales yet.
              </p>
            )}
          </section>

          <p className="text-[10px] leading-relaxed text-muted">
            Generated {new Date(data.generatedAt).toLocaleString("en-US")}. Revenue counts orders
            whose status is completed and excludes cancelled orders. Refunds are not deducted.
          </p>
        </div>
      )}
    </main>
  );
}
