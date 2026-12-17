"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "../lib/Cart";
import type { SizeStock } from "../lib/data";

export default function AddToCart({ productId, sizes }: { productId: string; sizes: SizeStock[] }) {
  const { add } = useCart();
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [state, setState] = useState<"idle" | "needSize" | "added">("idle");

  const selected = sizes.find((s) => s.size === size);
  const maxQty = Math.max(1, Math.min(10, selected?.quantity ?? 10));

  function submit() {
    if (!size) return setState("needSize");
    if (!selected?.quantity) return;
    add(productId, size, qty);
    setState("added");
  }

  if (!sizes.length) {
    return <p className="text-xs text-muted">This gadget is not available right now.</p>;
  }

  return (
    <div>
      <fieldset>
        <legend className="mb-3 text-xs font-bold">Select option</legend>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => {
            const soldOut = s.quantity <= 0;
            return (
              <button
                key={s.size}
                type="button"
                aria-pressed={size === s.size}
                disabled={soldOut}
                onClick={() => {
                  setSize(s.size);
                  setQty(1);
                  setState("idle");
                }}
                className={`min-w-14 rounded-full border px-4 py-2.5 text-xs font-bold transition-colors ${
                  size === s.size
                    ? "border-brand bg-brand text-white"
                    : soldOut
                      ? "cursor-not-allowed border-black/10 text-muted line-through"
                      : "border-black/10 bg-white hover:border-brand hover:text-brand"
                }`}
              >
                {s.size}
              </button>
            );
          })}
        </div>
        {selected && (
          <p className="mt-2 text-[11px] text-muted">
            {selected.quantity} in stock for {selected.size}
          </p>
        )}
        {state === "needSize" && (
          <p role="alert" className="mt-3 text-xs text-red-600">
            Choose an option to add this gadget to your cart.
          </p>
        )}
      </fieldset>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <div className="flex items-center rounded-full border border-black/10 bg-white" role="group" aria-label="Quantity">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="size-11 text-lg">
            −
          </button>
          <span className="w-6 text-center text-xs font-bold" aria-live="polite">
            {qty}
          </span>
          <button type="button" onClick={() => setQty((q) => Math.min(maxQty, q + 1))} aria-label="Increase quantity" className="size-11 text-lg">
            +
          </button>
        </div>
        <button
          type="button"
          onClick={submit}
          disabled={!selected?.quantity}
          className="rounded-full bg-brand px-8 py-3.5 text-xs font-bold text-white shadow-[0_14px_28px_-14px_var(--color-brand)] transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          Add to cart
        </button>
      </div>

      {state === "added" && (
        <p role="status" className="mt-4 text-xs">
          Added to your cart.{" "}
          <Link href="/cart" className="font-bold text-brand underline">
            View cart
          </Link>
        </p>
      )}
    </div>
  );
}
