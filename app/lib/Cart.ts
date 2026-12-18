"use client";
import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getProduct, type Product, type Shop } from "./api";

export type CartLine = { productId: string; size: string; qty: number };

type CartCtx = {
  lines: CartLine[];
  count: number;
  ready: boolean;
  add: (productId: string, size: string, qty?: number) => void;
  setQty: (productId: string, size: string, qty: number) => void;
  remove: (productId: string, size: string) => void;
  clear: () => void;
};

const KEY = "qadam-cart-v1";
const Ctx = createContext<CartCtx | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // Restore after mount so server HTML and the first client render match.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  }, [lines, ready]);

  const add = useCallback((productId: string, size: string, qty = 1) => {
    setLines((prev) => {
      const hit = prev.find((l) => l.productId === productId && l.size === size);
      if (hit) return prev.map((l) => (l === hit ? { ...l, qty: Math.min(l.qty + qty, 10) } : l));
      return [...prev, { productId, size, qty }];
    });
  }, []);

  const setQty = useCallback((productId: string, size: string, qty: number) => {
    setLines((prev) =>
      prev.map((l) => (l.productId === productId && l.size === size ? { ...l, qty: Math.max(1, Math.min(qty, 10)) } : l)),
    );
  }, []);

  const remove = useCallback((productId: string, size: string) => {
    setLines((prev) => prev.filter((l) => !(l.productId === productId && l.size === size)));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(
    () => ({ lines, count: lines.reduce((n, l) => n + l.qty, 0), ready, add, setQty, remove, clear }),
    [lines, ready, add, setQty, remove, clear],
  );
  return createElement(Ctx.Provider, { value }, children);
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}

export type DetailedLine = CartLine & { product: Product; shop: Shop };
export type ShopGroup = { shop: Shop; items: DetailedLine[]; subtotal: number };

// Product details live in the API, so the cart only stores ids + sizes.
// Results (including misses) are memoised for the whole browser session.
const productCache = new Map<string, Product | null>();

export function useCartDetails() {
  const { lines, ready: cartReady } = useCart();
  const [catalog, setCatalog] = useState<Record<string, Product>>({});
  const [loading, setLoading] = useState(true);

  const idsKey = useMemo(
    () => [...new Set(lines.map((l) => l.productId))].sort().join(","),
    [lines],
  );

  useEffect(() => {
    if (!cartReady) return;
    const ids = idsKey ? idsKey.split(",") : [];
    const missing = ids.filter((id) => !productCache.has(id));

    if (!missing.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCatalog(Object.fromEntries(ids.flatMap((id) => {
        const product = productCache.get(id);
        return product ? [[id, product]] : [];
      })));
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    Promise.allSettled(missing.map(async (id) => [id, await getProduct(id)] as const))
      .then((results) => {
        for (const result of results) {
          if (result.status === "fulfilled") productCache.set(result.value[0], result.value[1]);
        }
        if (cancelled) return;
        setCatalog(Object.fromEntries(ids.flatMap((id) => {
          const product = productCache.get(id);
          return product ? [[id, product]] : [];
        })));
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [idsKey, cartReady]);

  const items = useMemo<DetailedLine[]>(() => {
    return lines.flatMap((line) => {
      const product = catalog[line.productId];
      if (!product) return [];
      const shop = product.shop ?? {
        id: product.shopId || "shop-devicetechmart",
        name: "Devicetechmart",
        doorNumber: "",
        floor: "",
        address: "",
        description: "",
        creditValue: 0,
      };
      return [{ ...line, product, shop }];
    });
  }, [lines, catalog]);

  const groups = useMemo(() => {
    const map = new Map<string, ShopGroup>();
    for (const item of items) {
      const group = map.get(item.shop.id) ?? { shop: item.shop, items: [], subtotal: 0 };
      group.items.push(item);
      group.subtotal += item.product.price * item.qty;
      map.set(item.shop.id, group);
    }
    return [...map.values()];
  }, [items]);

  return {
    items,
    groups,
    subtotal: groups.reduce((sum, group) => sum + group.subtotal, 0),
    loading: !cartReady || loading,
    ready: cartReady && !loading,
  };
}
