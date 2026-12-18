"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AccountShell from "../components/AccountShell";
import { useAuth } from "../lib/Auth";
import { ApiError, authApi, customerApi, money, type Consent, type Customer } from "../lib/api";
import { CREDIT_REDEMPTION_THRESHOLD } from "../lib/credits";

const PROMO_CREDIT_UNIT = Number(process.env.NEXT_PUBLIC_PROMO_CREDIT_UNIT ?? 30000) || 30000;
const field = "w-full rounded-lg border border-black/15 px-4 py-3 text-xs outline-none focus:border-brand";
const button = "rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50";

export default function AccountPage() {
  return (
    <AccountShell role="customer" title="Profile" active="/account">
      <CustomerAccount />
    </AccountShell>
  );
}

function CustomerAccount() {
  const { customer, ready } = useAuth();
  const [profile, setProfile] = useState<Customer | null>(null);
  const [consent, setConsent] = useState<Consent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    if (!ready || !customer) return;
    Promise.all([customerApi.getProfile(), customerApi.getConsent()])
      .then(([profileData, consentData]) => {
        setProfile(profileData);
        setConsent(consentData.consent);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load your profile."))
      .finally(() => setLoading(false));
  }, [ready, customer]);

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const updated = await customerApi.updateProfile({
        name: profile.name,
        phoneNumber: profile.phoneNumber,
        size: profile.size,
        shoesBrand: profile.shoesBrand,
        category: profile.category,
      });
      setProfile(updated);
      setMessage("Profile saved.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleConsent() {
    if (!consent) return;
    setError(null);
    setMessage(null);
    try {
      const updated = await customerApi.updateConsent(!consent.granted);
      setConsent(updated.consent);
      setMessage(updated.consent.granted ? "Marketing emails enabled." : "Marketing emails turned off.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update marketing consent.");
    }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const result = await authApi.changePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setMessage(result.message);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not change your password.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-surface" />;
  if (!profile) return <p className="rounded-xl bg-red-50 p-4 text-xs text-red-600">{error ?? "Profile not available."}</p>;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <form onSubmit={saveProfile} className="space-y-4 rounded-2xl border border-black/10 p-6">
        <h2 className="text-sm font-bold">Device preferences and contact</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold">Full name
            <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required className={`${field} mt-1`} />
          </label>
          <label className="text-xs font-semibold">Phone number
            <input value={profile.phoneNumber} onChange={(e) => setProfile({ ...profile, phoneNumber: e.target.value })} required className={`${field} mt-1`} />
          </label>
          <label className="text-xs font-semibold">Preferred option
            <input value={profile.size} onChange={(e) => setProfile({ ...profile, size: e.target.value })} required className={`${field} mt-1`} />
          </label>
          <label className="text-xs font-semibold">Favourite brand
            <input value={profile.shoesBrand} onChange={(e) => setProfile({ ...profile, shoesBrand: e.target.value })} required className={`${field} mt-1`} />
          </label>
          <label className="text-xs font-semibold">Category
            <input value={profile.category} onChange={(e) => setProfile({ ...profile, category: e.target.value })} required className={`${field} mt-1`} />
          </label>
          <label className="text-xs font-semibold">Email
            <input value={profile.email} readOnly className={`${field} mt-1 bg-surface text-muted`} />
          </label>
        </div>
        <button type="submit" disabled={saving} className={button}>{saving ? "Saving…" : "Save profile"}</button>
      </form>

      <div className="space-y-6">
        <section className="rounded-2xl bg-surface p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold">Your promo code</h2>
              <p className="mt-2 font-mono text-xl font-bold tracking-[0.16em]">{profile.promoCode || "—"}</p>
              <p className="mt-1 text-xs text-muted">
                {profile.promoCredits ?? 0} credit{(profile.promoCredits ?? 0) === 1 ? "" : "s"} earned
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted">
            Every {money(PROMO_CREDIT_UNIT)} you spend on gadgets earns you 1 credit, and you also earn 1
            credit for every {money(PROMO_CREDIT_UNIT)} a friend spends with your code. Credits grow in
            proportion to the total value of the products purchased. Save at least{" "}
            {CREDIT_REDEMPTION_THRESHOLD} credits to unlock a discount at checkout.
          </p>
          <Link
            href="/account/promo"
            className="mt-4 inline-block rounded-full border border-ink px-5 py-2 text-xs font-semibold hover:bg-ink hover:text-white"
          >
            View promo credits
          </Link>
        </section>

        <section className="rounded-2xl bg-surface p-6">
          <h2 className="text-sm font-bold">Marketing emails</h2>
          <p className="mt-2 text-xs text-muted">
            {consent?.granted ? "You are opted in to Devicetechmart news and offers." : "You are not receiving marketing emails."}
          </p>
          <button onClick={toggleConsent} className="mt-4 rounded-full border border-ink px-5 py-2 text-xs font-semibold hover:bg-ink hover:text-white">
            {consent?.granted ? "Turn off marketing" : "Opt in"}
          </button>
        </section>

        <form onSubmit={changePassword} className="space-y-3 rounded-2xl border border-black/10 p-6">
          <h2 className="text-sm font-bold">Change password</h2>
          <input type="password" required autoComplete="current-password" placeholder="Current password" aria-label="Current password"
            value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={field} />
          <input type="password" required minLength={8} autoComplete="new-password" placeholder="New password (8+ characters)" aria-label="New password"
            value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={field} />
          <button type="submit" disabled={saving} className={button}>{saving ? "Saving…" : "Change password"}</button>
        </form>

        {message && <p role="status" className="rounded-lg bg-green-50 p-3 text-xs text-green-700">{message}</p>}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</p>}
      </div>
    </div>
  );
}
