"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "../lib/Auth";
import { isAdminSession } from "../lib/admin";
import type { Role } from "../lib/api";

const navs: Record<Role, { href: string; label: string }[]> = {
  customer: [
    { href: "/account", label: "Profile" },
    { href: "/account/orders", label: "Orders" },
    { href: "/account/promo", label: "Promo credits" },
  ],
  seller: [
    { href: "/seller", label: "Overview" },
    { href: "/seller/products", label: "Products" },
    { href: "/seller/orders", label: "Orders" },
    { href: "/seller/checkouts", label: "Deliveries" },
    { href: "/seller/profile", label: "Store profile" },
  ],
};

export default function AccountShell({
  role,
  title,
  active,
  children,
}: {
  role: Role;
  title: string;
  active?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const { ready, session, signOut } = useAuth();

  if (!ready) {
    return (
      <main className="wrapper py-12">
        <div className="h-8 w-48 animate-pulse rounded bg-surface" />
        <div className="mt-8 h-64 animate-pulse rounded-2xl bg-surface" />
      </main>
    );
  }

  if (!session) {
    const next = typeof window === "undefined" ? `/${role}` : window.location.pathname;
    return (
      <main className="wrapper py-16">
        <div className="max-w-md rounded-2xl bg-surface p-6">
          <h1 className="text-lg font-bold">Please sign in</h1>
          <p className="mt-2 text-xs text-muted">
            {role === "seller"
              ? "This dashboard is for the Devicetechmart store owner."
              : "This area is for customers with a Devicetechmart account."}
          </p>
          <div className="mt-5 flex gap-3">
            <Link href={`/login?role=${role}&next=${encodeURIComponent(next)}`} className="rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">Sign in</Link>
            {role === "customer" && (
              <Link href="/login?mode=register" className="rounded-full border border-ink px-6 py-2.5 text-xs font-semibold hover:bg-ink hover:text-white">Create account</Link>
            )}
          </div>
        </div>
      </main>
    );
  }

  if (session.role !== role) {
    return (
      <main className="wrapper py-16">
        <div className="max-w-md rounded-2xl bg-surface p-6">
          <h1 className="text-lg font-bold">Wrong account type</h1>
          <p className="mt-2 text-xs text-muted">
            You are signed in as {session.role === "seller" ? "the store owner" : "a customer"}. This page needs{" "}
            {role === "seller" ? "the Devicetechmart store owner" : "a customer account"}.
          </p>
          <Link href={session.role === "seller" ? "/seller" : "/account"} className="mt-5 inline-block rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark">
            Go to my dashboard
          </Link>
        </div>
      </main>
    );
  }

  const links = isAdminSession(session)
    ? [
        ...navs[role],
        { href: "/admin/payouts", label: "Payouts" },
        { href: "/admin/revenue", label: "Revenue" },
      ]
    : navs[role];
  const name = session.role === "seller" ? (session.user as { shopName?: string; name: string }).shopName || session.user.name : session.user.name;

  async function handleSignOut() {
    await signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <main className="wrapper py-8 md:py-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted">{role === "seller" ? "Store dashboard" : "My account"}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-1 text-xs text-muted">Signed in as {name} · {session.user.email}</p>
        </div>
        <button onClick={handleSignOut} className="rounded-full border border-black/15 px-5 py-2 text-xs font-semibold transition-colors hover:border-brand hover:text-brand">
          Sign out
        </button>
      </div>

      <nav aria-label="Account" className="mb-8 flex flex-wrap gap-2 border-b border-black/10 pb-4 text-xs">
        {links.map((link) => {
          const isActive = active ? link.href === active : false;
          return (
            <Link key={link.href} href={link.href} aria-current={isActive ? "page" : undefined}
              className={`rounded-full px-4 py-2 transition-colors ${isActive ? "bg-brand text-white" : "bg-surface hover:bg-brand/10"}`}>
              {link.label}
            </Link>
          );
        })}
      </nav>

      {children}
    </main>
  );
}
