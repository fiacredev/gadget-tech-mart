"use client";
import Link from "next/link";
import GadgetImage from "./GadgetImage";
import { useCart, useCartDetails } from "../lib/Cart";
import { useAuth } from "../lib/Auth";
import { quoteCredits } from "../lib/credits";
import { money } from "../lib/data";

export default function CartView() {
  const { ready, setQty, remove } = useCart();
  const { customer } = useAuth();
  const { groups, subtotal, ready: detailsReady } = useCartDetails();
  const availableCredits = customer?.promoCredits ?? 0;
  const credits = quoteCredits(
    availableCredits,
    groups.map((group) => ({
      id: group.shop.id,
      subtotal: group.subtotal,
      creditValue: group.shop.creditValue,
    })),
  );
  const total = Math.max(0, subtotal - credits.discount);

  if (!ready || !detailsReady) return <p className="py-16 text-sm text-muted">Loading your cart…</p>;

  if (!groups.length)
    return (
      <div className="py-16 text-center">
        <p className="text-sm text-muted">Your cart is empty.</p>
        <Link href="/collection" className="mt-5 inline-block rounded-full bg-brand px-7 py-3 text-xs font-semibold text-white hover:bg-brand-dark">Browse gadgets</Link>
      </div>
    );

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
      <div className="space-y-8">
        {groups.map((g) => (
          <section key={g.shop.id} aria-label={g.shop.name}>
            <h2 className="mb-3 flex items-center gap-3 text-sm font-bold">
              <span className="font-display text-lg text-brand">{g.shop.doorNumber || "—"}</span>{g.shop.name}
            </h2>
            <ul className="divide-y divide-black/10 rounded-2xl border border-black/10">
              {g.items.map((it) => (
                <li key={`${it.productId}-${it.size}`} className="flex gap-4 p-4">
                  <Link href={`/product/${it.productId}`} className="grid size-24 shrink-0 place-items-center rounded-xl bg-surface p-2">
                    <GadgetImage src={it.product.images[0]} alt={it.product.name} className="w-full" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-xs font-semibold">{it.product.name}</h3>
                        <p className="mt-1 text-[11px] text-muted">Option {it.size}</p>
                      </div>
                      <p className="text-xs font-semibold">{money(it.product.price * it.qty)}</p>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-full border border-black/15" role="group" aria-label={`Quantity for ${it.product.name}`}>
                        <button onClick={() => setQty(it.productId, it.size, it.qty - 1)} aria-label="Decrease quantity" className="size-8">−</button>
                        <span className="w-5 text-center text-xs">{it.qty}</span>
                        <button onClick={() => setQty(it.productId, it.size, it.qty + 1)} aria-label="Increase quantity" className="size-8">+</button>
                      </div>
                      <button onClick={() => remove(it.productId, it.size)} className="text-[11px] text-muted underline hover:text-brand">Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <aside className="h-fit rounded-2xl bg-surface p-6">
        <h2 className="text-sm font-bold">Order summary</h2>
        <dl className="mt-4 space-y-2 text-xs">
          {groups.map((g) => (
            <div key={g.shop.id} className="flex justify-between"><dt className="text-muted">{g.shop.name}</dt><dd>{money(g.subtotal)}</dd></div>
          ))}
          <div className="flex justify-between border-t border-black/10 pt-3"><dt className="text-muted">Subtotal</dt><dd>{money(subtotal)}</dd></div>
          {credits.discount > 0 && (
            <div className="flex justify-between text-green-700">
              <dt>Promo credits ({credits.credits})</dt>
              <dd>−{money(credits.discount)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-black/10 pt-3 text-sm font-bold"><dt>Total</dt><dd>{money(total)}</dd></div>
        </dl>
        <p className="mt-3 text-[11px] text-muted">
          {credits.discount > 0
            ? "Your credits are applied automatically. The final amount is confirmed on the checkout page."
            : credits.needed > 0
              ? `You have ${availableCredits} credit${availableCredits === 1 ? "" : "s"}. Earn ${credits.needed} more to unlock a discount at checkout.`
              : "Credits are applied automatically at checkout."}
        </p>
        <Link href="/checkout" className="mt-5 block rounded-full bg-brand py-3 text-center text-xs font-semibold text-white hover:bg-brand-dark">Checkout</Link>
      </aside>
    </div>
  );
}
