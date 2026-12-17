"use client";
import Link from "next/link";
import { BagIcon } from "./Icons";
import { useCart } from "../lib/Cart";

export default function CartButton() {
  const { count, ready } = useCart();
  return (
    <Link href="/cart" aria-label={`Cart${ready && count ? `, ${count} items` : ""}`}
      className="relative grid size-8 place-items-center rounded-full border border-black/15 transition-colors hover:border-brand hover:text-brand">
      <BagIcon />
      {ready && count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 grid min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-bold leading-4 text-white">
          {count}
        </span>
      )}
    </Link>
  );
}