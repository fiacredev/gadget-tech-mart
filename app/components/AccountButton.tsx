"use client";

import Link from "next/link";
import { useAuth } from "../lib/Auth";

export default function AccountButton() {
  const { ready, session } = useAuth();
  const href = !ready ? "/login" : session?.role === "seller" ? "/seller" : session ? "/account" : "/login";
  const label = session ? (session.role === "seller" ? "Store dashboard" : "My account") : "Get Started";

  return (
    <Link
      href={href}
      aria-label={session ? label : "Get Started — sign in or create an account"}
      className="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-3.5 text-[11px] font-bold text-white shadow-[0_10px_24px_-12px_var(--color-brand)] transition-colors hover:bg-brand-dark sm:px-5 sm:text-[12px]"
    >
      {label}
    </Link>
  );
}
