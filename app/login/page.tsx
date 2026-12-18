"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useAuth } from "../lib/Auth";
import { ApiError, authApi, type Role } from "../lib/api";

const field = "w-full rounded-lg border border-black/15 px-4 py-3 text-xs outline-none focus:border-brand";

type Mode = "login" | "register";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { setSession } = useAuth();
  const initialRole: Role = params.get("role") === "seller" ? "seller" : "customer";
  const [role, setRole] = useState<Role>(initialRole);
  const [mode, setMode] = useState<Mode>(
    params.get("mode") === "register" && initialRole === "customer" ? "register" : "login",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const next = params.get("next");
  const destination =
    next && next.startsWith("/") && !next.startsWith("//")
      ? next
      : role === "seller"
        ? "/seller"
        : "/account";

  function switchRole(value: Role) {
    setRole(value);
    setMode("login");
    setError(null);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();

    try {
      const session =
        mode === "login"
          ? await authApi.login(role, text("email"), String(data.get("password") ?? ""))
          : await authApi.registerCustomer({
              name: text("name"),
              email: text("email"),
              phoneNumber: text("phoneNumber"),
              password: String(data.get("password") ?? ""),
              size: text("size"),
              shoesBrand: text("shoesBrand"),
              category: text("category"),
              marketingConsent: data.get("marketingConsent") === "on",
            });

      setSession(session);
      router.push(destination);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.details?.length ? err.details.map((d) => d.message).join(" ") : err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-10 py-6 md:grid-cols-[1fr_260px]">
      <form onSubmit={onSubmit} className="space-y-5">
        {role === "seller" ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3 text-xs">
            <div>
              <p className="font-bold">Devicetechmart store owner</p>
              <p className="mt-0.5 text-[11px] text-muted">Manage the storefront, products and orders.</p>
            </div>
            <button type="button" onClick={() => switchRole("customer")} className="font-semibold text-brand underline">
              Customer sign in
            </button>
          </div>
        ) : (
          <div className="flex gap-4 text-xs">
            {(["login", "register"] as const).map((value) => (
              <button key={value} type="button" onClick={() => setMode(value)}
                className={`pb-1 font-semibold capitalize transition-colors ${mode === value ? "border-b-2 border-brand text-ink" : "text-muted"}`}>
                {value === "login" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-3">
          {mode === "register" && role === "customer" && (
            <input required name="name" autoComplete="name" placeholder="Full name" aria-label="Full name" className={field} />
          )}
          <input required name="email" type="email" autoComplete="email" placeholder="Email" aria-label="Email" className={field} />
          <div className="relative">
            <input required name="password" type={showPassword ? "text" : "password"}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              placeholder={mode === "register" ? "Password (at least 8 characters)" : "Password"} aria-label="Password" className={field} />
            <button type="button" onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-muted hover:text-brand">
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {mode === "register" && role === "customer" && (
            <>
              <input required name="phoneNumber" type="tel" autoComplete="tel" placeholder="Phone number" aria-label="Phone number" className={field} />
              <div className="grid gap-3 sm:grid-cols-3">
                <input required name="size" placeholder="Preferred option (e.g. 44mm)" aria-label="Preferred option" className={field} />
                <input required name="shoesBrand" placeholder="Favourite brand" aria-label="Favourite brand" className={field} />
                <input required name="category" placeholder="Category" aria-label="Category" className={field} />
              </div>
              <label className="flex items-start gap-3 rounded-lg bg-surface p-4 text-[11px] text-muted">
                <input type="checkbox" name="marketingConsent" className="mt-0.5" />
                <span>Send me Devicetechmart news and offers. Optional — you can change this later in your account.</span>
              </label>
            </>
          )}
        </div>

        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</p>}

        <button type="submit" disabled={submitting}
          className="w-full rounded-full bg-brand py-3 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50">
          {submitting
            ? "Please wait…"
            : mode === "login"
              ? role === "seller"
                ? "Sign in to store dashboard"
                : "Sign in"
              : "Create account"}
        </button>

        {role === "customer" ? (
          <>
            <p className="text-center text-[11px] text-muted">
              {mode === "login" ? "New to Devicetechmart? " : "Already have an account? "}
              <button type="button" onClick={() => setMode(mode === "login" ? "register" : "login")} className="font-semibold text-brand underline">
                {mode === "login" ? "Create an account" : "Sign in"}
              </button>
            </p>
            <p className="text-center text-[11px] text-muted">
              Store owner?{" "}
              <button type="button" onClick={() => switchRole("seller")} className="font-semibold text-brand underline">
                Sign in to the store dashboard
              </button>
            </p>
          </>
        ) : null}
      </form>

      <aside className="h-fit rounded-2xl bg-surface p-6 text-xs">
        <h2 className="font-bold">{role === "seller" ? "Devicetechmart store dashboard" : "Shop Devicetechmart"}</h2>
        <p className="mt-2 leading-relaxed text-muted">
          {role === "seller"
            ? "Manage the single Devicetechmart storefront: list gadgets, update option stock and move customer orders from pending to completed."
            : "Save your cart, place orders with Devicetechmart and follow your order from your account."}
        </p>
        <ul className="mt-4 space-y-2 text-muted">
          {(role === "seller"
            ? ["Store dashboard", "Product and stock tools", "Order status updates"]
            : ["One trusted store", "Pickup or delivery", "Cancel pending orders"]).map((item) => (
            <li key={item} className="flex gap-2"><span className="text-brand">•</span>{item}</li>
          ))}
        </ul>
        <Link href="/collection" className="mt-5 inline-block text-[11px] font-semibold text-brand underline">Keep browsing gadgets</Link>
      </aside>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="wrapper py-10 md:py-14">
      <h1 className="text-3xl font-bold tracking-tight">Your Devicetechmart account</h1>
      <p className="mt-2 text-xs text-muted">Sign in to check out, track orders, or manage the Devicetechmart store.</p>
      <Suspense fallback={<p className="py-16 text-sm text-muted">Loading…</p>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
