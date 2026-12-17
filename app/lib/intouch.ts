// Client-side state for the IntouchPay mobile-money flow.
//
// IntouchPay resolves a request-to-pay asynchronously: the browser receives a
// request id and a provider transaction id, then polls the status endpoint
// until the customer approves or rejects the prompt. The ids are kept in
// localStorage so a refresh or an accidental tab close can resume the same
// request instead of starting a second charge.

import type { Checkout, IntouchGatewayResponse, Payment } from "./api";

export type IntouchStatus = "pending" | "succeeded" | "failed";

export type IntouchSession = {
  checkoutReference: string;
  requestTransactionId: string;
  transactionId: string | null;
  amountMinor: number;
  currency: string;
  checkoutCurrency: string;
  phone: string;
  status: IntouchStatus;
  providerStatus: string | null;
  message: string | null;
  attempt: number;
  createdAt: string;
  updatedAt: string;
};

const STORAGE_PREFIX = "qadam:intouch:";
// Mobile-money prompts expire on the provider side. Stop polling an old
// session so a refreshed page never waits forever.
export const INTOUCH_SESSION_TTL_MS = 30 * 60 * 1000;

function storageKey(reference: string) {
  return `${STORAGE_PREFIX}${reference}`;
}

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadIntouchSession(reference: string): IntouchSession | null {
  if (!isBrowser() || !reference) return null;
  try {
    const raw = window.localStorage.getItem(storageKey(reference));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<IntouchSession>;
    if (!parsed || typeof parsed !== "object") return null;
    if (typeof parsed.requestTransactionId !== "string" || !parsed.requestTransactionId) return null;
    if (typeof parsed.amountMinor !== "number" || parsed.amountMinor <= 0) return null;
    return {
      checkoutReference: parsed.checkoutReference ?? reference,
      requestTransactionId: parsed.requestTransactionId,
      transactionId: parsed.transactionId ? String(parsed.transactionId) : null,
      amountMinor: parsed.amountMinor,
      currency: parsed.currency ?? "RWF",
      checkoutCurrency: parsed.checkoutCurrency ?? "rwf",
      phone: parsed.phone ?? "",
      status: parsed.status === "succeeded" || parsed.status === "failed" ? parsed.status : "pending",
      providerStatus: parsed.providerStatus ?? null,
      message: parsed.message ?? null,
      attempt: Number.isFinite(parsed.attempt) ? Number(parsed.attempt) : 1,
      createdAt: parsed.createdAt ?? new Date().toISOString(),
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveIntouchSession(session: IntouchSession) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(storageKey(session.checkoutReference), JSON.stringify(session));
  } catch {
    // A full or disabled localStorage must not break the payment flow.
  }
}

export function clearIntouchSession(reference: string) {
  if (!isBrowser() || !reference) return;
  try {
    window.localStorage.removeItem(storageKey(reference));
  } catch {
    // Ignore storage failures.
  }
}

export function intouchSessionExpired(session: IntouchSession, now = Date.now()) {
  if (session.status !== "pending") return false;
  // Measure from when the prompt was created, not from the last poll, so a page
  // left open cannot keep an expired provider prompt alive forever.
  const started = Date.parse(session.createdAt);
  const updated = Date.parse(session.updatedAt);
  const reference = Number.isFinite(started) ? started : updated;
  return Number.isFinite(reference) && now - reference > INTOUCH_SESSION_TTL_MS;
}

// IntouchPay expects a caller-chosen numeric request id. Deriving it from the
// checkout reference and attempt keeps retries deterministic, so a refresh or a
// double click reuses the same id instead of creating a second charge. A new id
// is only derived when a previous attempt reached a terminal state and the
// customer explicitly tries again.
function hashRequestSeed(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString().padStart(10, "0");
}

export function newIntouchRequestId(reference: string, attempt = 1) {
  const seed = `${reference}:${attempt}`;
  const left = hashRequestSeed(`${seed}:left`);
  const right = hashRequestSeed(`${seed}:right`).slice(0, 5);
  // Keep the first digit non-zero so a provider that parses the id as a number
  // never drops leading zeros and mismatches the id we poll with.
  return `1${left}${right}`.slice(0, 15);
}

function statusText(data: IntouchGatewayResponse | null | undefined) {
  if (!data) return "";
  const nested = data.data && typeof data.data === "object" ? data.data : undefined;
  return String(
    data.transactionstatus ??
      data.transaction_status ??
      data.status ??
      nested?.transactionstatus ??
      nested?.status ??
      data.message ??
      "",
  ).trim();
}

export function normalizeIntouchStatus(value: unknown): IntouchStatus {
  const text = String(value ?? "").trim();
  if (!text) return "pending";
  // Some IntouchPay deployments answer with the MTN-style TS/TF codes instead
  // of a word, so accept both forms.
  if (/^(TS|TF)$/i.test(text)) return /^TS$/i.test(text) ? "succeeded" : "failed";
  if (/\b(SUCCESS|SUCCESSFUL|APPROVED|COMPLETE|COMPLETED|PAID|DONE)\b/i.test(text)) return "succeeded";
  if (/\b(FAIL|FAILED|REJECT|REJECTED|CANCEL|CANCELLED|CANCELED|DECLIN|EXPIRED|TIMEOUT|ERROR|REVERSED)\b/i.test(text)) {
    return "failed";
  }
  return "pending";
}

export function intouchStatusFromResponse(data: IntouchGatewayResponse | null | undefined) {
  return normalizeIntouchStatus(statusText(data));
}

export function intouchProviderStatus(data: IntouchGatewayResponse | null | undefined) {
  const text = statusText(data);
  return text || null;
}

function nestedValue(data: IntouchGatewayResponse | null | undefined, keys: string[]) {
  if (!data) return undefined;
  for (const key of keys) {
    const value = data[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  const nested = data.data && typeof data.data === "object" ? data.data : undefined;
  if (nested) {
    for (const key of keys) {
      const value = nested[key];
      if (value !== undefined && value !== null && value !== "") return value;
    }
  }
  return undefined;
}

export function intouchTransactionId(data: IntouchGatewayResponse | null | undefined) {
  const value = nestedValue(data, [
    "transactionid",
    "transaction_id",
    "transactionId",
    "providerTransactionId",
  ]);
  return value === undefined ? null : String(value);
}

export function intouchRequestIdFromResponse(data: IntouchGatewayResponse | null | undefined) {
  const value = nestedValue(data, [
    "requesttransactionid",
    "requesttransaction_id",
    "requestTransactionId",
  ]);
  return value === undefined ? null : String(value);
}

// The balance endpoint returns a decimal string such as "180669.00" in RWF.
export function intouchBalanceAmount(data: IntouchGatewayResponse | null | undefined) {
  const value = nestedValue(data, [
    "balance",
    "availablebalance",
    "available_balance",
    "accountbalance",
    "account_balance",
  ]);
  const amount = Number(value);
  return Number.isFinite(amount) ? amount : null;
}

// Deposit responses use a provider reference under one of several names.
export function intouchPayoutReference(data: IntouchGatewayResponse | null | undefined) {
  const value = nestedValue(data, [
    "referenceid",
    "reference_id",
    "transactionid",
    "transaction_id",
    "requesttransactionid",
  ]);
  return value === undefined ? null : String(value);
}

// Turns an Intouch session into the same shape the confirmation screen already
// understands. IntouchPay settles MTN Mobile Money in RWF, so both the platform
// amount (RWF) and the provider amount are kept side by side.
export function intouchPaymentFor(session: IntouchSession, checkout: Checkout): Payment {
  const amountMinor = Math.round(Number(checkout.total ?? 0) * 100);
  const paidAt = session.status === "succeeded" ? session.updatedAt : null;
  return {
    id: `intouch-${session.requestTransactionId}`,
    provider: "intouch",
    status:
      session.status === "succeeded"
        ? "succeeded"
        : session.status === "failed"
          ? "failed"
          : "processing",
    amountMinor,
    amount: amountMinor / 100,
    amountRefundedMinor: 0,
    amountRefunded: 0,
    currency: session.checkoutCurrency,
    providerAmountMinor: session.amountMinor,
    providerAmount: session.amountMinor / 100,
    providerAmountRefundedMinor: 0,
    providerCurrency: session.currency,
    intouchRequestId: session.requestTransactionId,
    intouchTransactionId: session.transactionId,
    intouchProviderStatus: session.providerStatus,
    payerPhone: session.phone,
    failureMessage: session.status === "failed" ? session.message : null,
    refunds: [],
    paidAt,
    createdAt: session.createdAt,
  };
}
