"use client";

import { useEffect, useState } from "react";
import AccountShell from "../../components/AccountShell";
import { useAuth } from "../../lib/Auth";
import { ApiError, authApi, sellerApi, type Seller } from "../../lib/api";
import { CREDIT_REDEMPTION_THRESHOLD } from "../../lib/credits";

const field = "w-full rounded-lg border border-black/15 px-4 py-3 text-xs outline-none focus:border-brand";
const button = "rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-dark disabled:opacity-50";

export default function SellerProfilePage() {
  return (
    <AccountShell role="seller" title="Store profile" active="/seller/profile">
      <SellerProfile />
    </AccountShell>
  );
}

function SellerProfile() {
  const { ready, seller, setSession, session } = useAuth();
  const [profile, setProfile] = useState<Seller | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    if (!ready || !seller) return;
    sellerApi.getProfile()
      .then(setProfile)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not load your store profile."))
      .finally(() => setLoading(false));
  }, [ready, seller]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    setSaving(true);
    setMessage(null);
    setError(null);
    try {
      const updated = await sellerApi.updateProfile({
        name: profile.name,
        payoutBankAccount: profile.payoutBankAccount,
        shopName: profile.shopName,
        phone: profile.phone,
        doorNumber: profile.doorNumber,
        floor: profile.floor,
        address: profile.address,
        description: profile.description,
        creditValue: profile.creditValue,
      });
      setProfile(updated);
      if (session?.role === "seller") setSession({ role: "seller", admin: session.admin, user: updated });
      setMessage("Store profile saved.");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save your store profile.");
    } finally {
      setSaving(false);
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

  if (loading) return <div className="h-96 animate-pulse rounded-2xl bg-surface" />;
  if (!profile) return <p className="rounded-xl bg-red-50 p-4 text-xs text-red-600">{error ?? "Profile not available."}</p>;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <form onSubmit={save} className="space-y-4 rounded-2xl border border-black/10 p-6">
        <h2 className="text-sm font-bold">How customers see Devicetechmart</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold">Store name
            <input value={profile.shopName} onChange={(e) => setProfile({ ...profile, shopName: e.target.value })} className={`${field} mt-1`} />
          </label>
          <label className="text-xs font-semibold">Store number
            <input value={profile.doorNumber} onChange={(e) => setProfile({ ...profile, doorNumber: e.target.value })} className={`${field} mt-1`} placeholder="A-12" />
          </label>
          <label className="text-xs font-semibold">Floor
            <input value={profile.floor} onChange={(e) => setProfile({ ...profile, floor: e.target.value })} className={`${field} mt-1`} placeholder="Ground" />
          </label>
          <label className="text-xs font-semibold">Phone
            <input value={profile.phone ?? ""} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className={`${field} mt-1`} />
          </label>
          <label className="text-xs font-semibold sm:col-span-2">Address
            <input value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} className={`${field} mt-1`} />
          </label>
          <label className="text-xs font-semibold sm:col-span-2">Description
            <textarea value={profile.description} onChange={(e) => setProfile({ ...profile, description: e.target.value })} rows={4} className={`${field} mt-1`} />
          </label>
        </div>

        <h2 className="pt-3 text-sm font-bold">Customer credits</h2>
        <div className="rounded-xl bg-surface p-4">
          <label className="text-xs font-semibold">Value of 1 credit
            <input
              type="number"
              min={0}
              max={1000000}
              step={100}
              value={profile.creditValue}
              onChange={(e) => setProfile({ ...profile, creditValue: Number(e.target.value) || 0 })}
              className={`${field} mt-1`}
            />
          </label>
          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            When a customer has saved at least {CREDIT_REDEMPTION_THRESHOLD} promo credits, this amount is
            taken off their goods at checkout automatically at Devicetechmart. The discount is capped at the
            value of the goods and never applies to delivery. Set 0 to stop accepting credits.
          </p>
        </div>

        <h2 className="pt-3 text-sm font-bold">Account</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold">Owner name
            <input value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} required className={`${field} mt-1`} />
          </label>
          <label className="text-xs font-semibold">Payout Bank Account (MTN MoMo Code)
            <input value={profile.payoutBankAccount ?? ""} onChange={(e) => setProfile({ ...profile, payoutBankAccount: e.target.value })} required className={`${field} mt-1`} />
          </label>
          <label className="text-xs font-semibold sm:col-span-2">Email
            <input value={profile.email} readOnly className={`${field} mt-1 bg-surface text-muted`} />
          </label>
        </div>

        <button type="submit" disabled={saving} className={button}>{saving ? "Saving…" : "Save store profile"}</button>
      </form>

      <div className="space-y-6">
        <form onSubmit={changePassword} className="space-y-3 rounded-2xl bg-surface p-6">
          <h2 className="text-sm font-bold">Change password</h2>
          <input type="password" required autoComplete="current-password" placeholder="Current password" aria-label="Current password"
            value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={field} />
          <input type="password" required minLength={8} autoComplete="new-password" placeholder="New password (8+ characters)" aria-label="New password"
            value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={field} />
          <button type="submit" disabled={saving} className={button}>{saving ? "Saving…" : "Change password"}</button>
          <p className="text-[11px] text-muted">Changing your password signs out your other devices.</p>
        </form>

        {message && <p role="status" className="rounded-lg bg-green-50 p-3 text-xs text-green-700">{message}</p>}
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</p>}
      </div>
    </div>
  );
}
