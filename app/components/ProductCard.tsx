"use client";
import { useState } from "react";
import Link from "next/link";
import GadgetImage from "./GadgetImage";
import { HeartIcon } from "./Icons";
import { money } from "../lib/api";
import type { Product } from "../lib/data";

export default function ProductCard({ product }: { product: Product }) {
  const [liked, setLiked] = useState(false);
  const shop = product.shop;

  return (
    <article className="group">
      <div className="relative overflow-hidden rounded-[22px] border border-black/5 bg-white shadow-[0_18px_40px_-30px_rgba(13,42,62,0.5)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_50px_-28px_rgba(13,42,62,0.5)]">
        <Link
          href={`/product/${product.id}`}
          className="relative grid aspect-square place-items-center overflow-hidden bg-[linear-gradient(160deg,#f7fbfe_0%,#e7f3fa_100%)] p-6"
        >
          <GadgetImage
            src={product.images[0]}
            alt={product.name}
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.06]"
          />
        </Link>
        <button
          type="button"
          onClick={() => setLiked((l) => !l)}
          aria-pressed={liked}
          aria-label={liked ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-3 top-3 grid size-9 place-items-center rounded-full border shadow-sm backdrop-blur transition-colors ${
            liked
              ? "border-brand bg-brand text-white"
              : "border-black/5 bg-white/90 text-ink hover:border-brand hover:text-brand"
          }`}
        >
          <HeartIcon filled={liked} className="size-3.5" />
        </button>
        <div className="flex items-center justify-between gap-3 bg-ink px-4 py-3.5 text-white">
          <div className="min-w-0">
            <h3 className="truncate text-[12px] font-bold tracking-tight">{product.name}</h3>
            <p className="mt-0.5 truncate text-[10px] uppercase tracking-wide text-white/55">
              {product.brand || product.category}
            </p>
          </div>
          <p className="shrink-0 text-[12px] font-bold">{money(product.price)}</p>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 px-1 text-[10px] text-muted">
        <span className="truncate font-semibold text-ink/70">
          {shop?.name ?? "Devicetechmart"}
          {shop?.doorNumber ? ` · Store ${shop.doorNumber}` : ""}
        </span>
        <span className="shrink-0 capitalize">{product.category}</span>
      </div>
    </article>
  );
}
