// Client-side preview of the credits the API will apply at checkout. The API
// recalculates the discount from the database, so this is only used to show the
// cart and checkout totals before the order is created.

// Customers save credits until they reach this balance; only then does the
// checkout start applying them. Keep this in sync with the API's
// PROMO_CREDIT_THRESHOLD.
export const CREDIT_REDEMPTION_THRESHOLD =
  Number(process.env.NEXT_PUBLIC_PROMO_CREDIT_THRESHOLD ?? 7) || 7;

export type CreditGroup = {
  id: string;
  subtotal: number;
  creditValue: number;
};

export type CreditAllocation = { credits: number; discount: number };

export type CreditQuote = {
  credits: number;
  discount: number;
  allocations: Record<string, CreditAllocation>;
  threshold: number;
  // How many more credits the customer needs before a discount unlocks.
  needed: number;
  eligible: boolean;
};

const round = (value: number) => Math.round(value * 100) / 100;

// Credits go to the shop where they are worth the most first, and a shop never
// discounts more than the value of its goods.
export function quoteCredits(
  available: number,
  groups: CreditGroup[],
  threshold = CREDIT_REDEMPTION_THRESHOLD,
): CreditQuote {
  const balance = Math.max(0, Math.floor(Number(available) || 0));
  const required = Math.max(1, Math.floor(Number(threshold) || 1));
  const eligible = balance >= required;

  let remaining = balance;
  const allocations: Record<string, CreditAllocation> = {};
  let credits = 0;
  let discount = 0;

  if (!eligible) {
    return {
      credits,
      discount,
      allocations,
      threshold: required,
      needed: required - balance,
      eligible,
    };
  }

  const candidates = groups
    .map((group) => ({
      id: String(group.id ?? ""),
      subtotal: Math.max(0, Number(group.subtotal) || 0),
      creditValue: Math.max(0, Number(group.creditValue) || 0),
    }))
    .filter((group) => group.id && group.subtotal > 0 && group.creditValue > 0)
    .sort((a, b) => b.creditValue - a.creditValue || b.subtotal - a.subtotal);

  for (const group of candidates) {
    if (remaining <= 0) break;
    const maxCredits = Math.floor(group.subtotal / group.creditValue);
    const used = Math.min(remaining, maxCredits);
    if (used <= 0) continue;

    const value = round(Math.min(group.subtotal, used * group.creditValue));
    allocations[group.id] = { credits: used, discount: value };
    credits += used;
    discount = round(discount + value);
    remaining -= used;
  }

  return { credits, discount, allocations, threshold: required, needed: 0, eligible };
}
