// The backend has no admin role, so admin pages are gated by an email
// allowlist on top of the normal customer/seller login.
//
// Server-side truth: backend ADMIN_EMAILS. The API marks a session as admin
// from that list, and the revenue report endpoint enforces it.
// Frontend fallback: NEXT_PUBLIC_ADMIN_EMAILS="seller:owner@example.com,finance@example.com".
// Prefix an entry with "customer:" or "seller:" to require that account type;
// an unprefixed email matches either role. During local development the seeded
// store owner account is allowed so the pages are testable.
import type { Role, Session } from "./api";

type AdminEntry = { role: Role | null; email: string };

const configured = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "").trim();
const developmentDefault = process.env.NODE_ENV !== "production" ? "seller:owner@devicetechmart.test" : "";

function parseEntry(value: string): AdminEntry | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const separator = trimmed.indexOf(":");
  if (separator > 0) {
    const role = trimmed.slice(0, separator).trim().toLowerCase();
    const email = trimmed.slice(separator + 1).trim().toLowerCase();
    if ((role === "customer" || role === "seller") && email) {
      return { role, email };
    }
  }
  return { role: null, email: trimmed.toLowerCase() };
}

export const ADMIN_ENTRIES = (configured || developmentDefault)
  .split(",")
  .map(parseEntry)
  .filter((entry): entry is AdminEntry => entry !== null);

export const ADMIN_EMAILS = ADMIN_ENTRIES.map((entry) => entry.email);

export function isAdminSession(session: Session | null | undefined) {
  if (!session) return false;
  // The API's allowlist is authoritative; the public list above is only a
  // fallback for the older payouts gate.
  if (session.admin) return true;
  const email = session.user.email.trim().toLowerCase();
  return ADMIN_ENTRIES.some(
    (entry) => entry.email === email && (!entry.role || entry.role === session.role),
  );
}
