// Curated electronics catalogue used by the storefront when the API is
// unreachable or still serves the legacy shoe catalogue. It mirrors the same
// Product/Shop shape and query behaviour as the backend so every existing page,
// cart and filter keeps working without special cases.

import type { PageMeta, Product, ProductQuery, Shop, SizeStock } from "./api";

export const ELECTRONICS_CATEGORIES = [
  "smartwatches",
  "laptops",
  "phones",
  "audio",
  "speakers",
  "chargers",
  "lights",
  "accessories",
  "other",
] as const;

export type ElectronicsCategory = (typeof ELECTRONICS_CATEGORIES)[number];

export function isElectronicsCategory(category?: string | null) {
  return Boolean(category && (ELECTRONICS_CATEGORIES as readonly string[]).includes(category));
}

function optionStock(entries: [string, number][]): SizeStock[] {
  return entries.map(([size, quantity]) => ({ size, quantity }));
}

const shops: Shop[] = [
  {
    id: "shop-gadgetbazar",
    name: "GadgetBazar",
    doorNumber: "G-01",
    floor: "Ground floor",
    address: "GadgetBazar Arcade, Kigali",
    description: "Our single store for smartwatches, phones, audio, laptops and everyday tech essentials.",
    phone: "+250 788 300 101",
    creditValue: 1000,
  },
];

const shopById = new Map(shops.map((shop) => [shop.id, shop]));

type Seed = {
  id: string;
  name: string;
  brand: string;
  category: ElectronicsCategory;
  price: number;
  description: string;
  image: string;
  shopId: string;
  options: [string, number][];
  soldCount: number;
  daysAgo: number;
};

const seeds: Seed[] = [
  {
    id: "gb-techfit-pro",
    name: "TechFit Pro Smartwatch",
    brand: "TechFit",
    category: "smartwatches",
    price: 185000,
    description:
      "The ultimate companion for modern living. Track your fitness, control your music, receive notifications and navigate with built-in GPS from a bright AMOLED display.",
    image: "/gadgets/watch-2.jpg",
    shopId: "shop-gadgetbazar",
    options: [["40mm", 8], ["44mm", 5]],
    soldCount: 42,
    daysAgo: 1,
  },
  {
    id: "gb-pulse-beat",
    name: "Pulse Beat ANC Headphones",
    brand: "Pulse Audio",
    category: "audio",
    price: 92000,
    description:
      "Over-ear wireless headphones with active noise cancellation, plush memory-foam ear cups and up to 38 hours of playtime on a single charge.",
    image: "/gadgets/headphones-2.jpg",
    shopId: "shop-gadgetbazar",
    options: [["Black", 6], ["Silver", 4]],
    soldCount: 36,
    daysAgo: 2,
  },
  {
    id: "gb-jbl-flip-6",
    name: "JBL Flip 6 Bluetooth Speaker",
    brand: "JBL",
    category: "speakers",
    price: 128000,
    description:
      "Bold JBL Original Pro Sound in a portable design. IP67 waterproof and dustproof, with 12 hours of playtime and PartyBoost for pairing multiple speakers.",
    image: "/gadgets/speaker-2.jpg",
    shopId: "shop-gadgetbazar",
    options: [["Black", 10], ["Blue", 6]],
    soldCount: 51,
    daysAgo: 3,
  },
  {
    id: "gb-jbl-go-3",
    name: "JBL Go 3 Mini Speaker",
    brand: "JBL",
    category: "speakers",
    price: 58000,
    description:
      "Pocket-sized JBL sound with a fresh rugged design. Waterproof and dustproof, with 5 hours of playtime and a built-in loop for easy carrying.",
    image: "/gadgets/speaker-1.jpg",
    shopId: "shop-gadgetbazar",
    options: [["Red", 7], ["Black", 9]],
    soldCount: 29,
    daysAgo: 4,
  },
  {
    id: "gb-novabook-air",
    name: 'NovaBook Air 14" Laptop',
    brand: "NovaBook",
    category: "laptops",
    price: 1250000,
    description:
      "A slim, lightweight laptop built for work and creativity. Sharp 14-inch display, fast solid-state storage, all-day battery life and a comfortable backlit keyboard.",
    image: "/gadgets/laptop-1.jpg",
    shopId: "shop-gadgetbazar",
    options: [["256GB", 4], ["512GB", 3]],
    soldCount: 18,
    daysAgo: 5,
  },
  {
    id: "gb-pixel-x-pro",
    name: "Pixel X Pro 5G Smartphone",
    brand: "Pixel",
    category: "phones",
    price: 780000,
    description:
      "A vivid edge-to-edge display, a versatile triple camera system and blazing-fast 5G performance in a sleek glass-and-metal body.",
    image: "/gadgets/phone-1.jpg",
    shopId: "shop-gadgetbazar",
    options: [["128GB", 6], ["256GB", 4]],
    soldCount: 33,
    daysAgo: 6,
  },
  {
    id: "gb-volt-65w",
    name: "Volt 65W GaN Fast Charger",
    brand: "Volt",
    category: "chargers",
    price: 32000,
    description:
      "Compact GaN wall charger with USB-C Power Delivery. Fast-charges phones, tablets and laptops from one small, travel-friendly brick.",
    image: "/gadgets/charger-1.jpg",
    shopId: "shop-gadgetbazar",
    options: [["65W", 15], ["100W", 9]],
    soldCount: 47,
    daysAgo: 7,
  },
  {
    id: "gb-powercore-20k",
    name: "PowerCore 20K Power Bank",
    brand: "PowerCore",
    category: "chargers",
    price: 45000,
    description:
      "High-capacity portable power with dual USB output and USB-C fast charging. Keeps your phone, earbuds and watch topped up all day.",
    image: "/gadgets/powerbank-1.jpg",
    shopId: "shop-gadgetbazar",
    options: [["20,000mAh", 12]],
    soldCount: 24,
    daysAgo: 8,
  },
  {
    id: "gb-aeropods-pro",
    name: "AeroPods Pro Earbuds",
    brand: "Aero",
    category: "audio",
    price: 68000,
    description:
      "True wireless earbuds with rich bass, clear calls and a pocketable charging case. Comfortable enough for commutes and workouts.",
    image: "/gadgets/earbuds-1.jpg",
    shopId: "shop-gadgetbazar",
    options: [["White", 8], ["Black", 6]],
    soldCount: 39,
    daysAgo: 9,
  },
  {
    id: "gb-lumen-lamp",
    name: "Lumen LED Desk Lamp",
    brand: "Lumen",
    category: "lights",
    price: 24000,
    description:
      "An adjustable LED desk lamp with bright, flicker-free light and a modern silhouette that fits any workspace.",
    image: "/gadgets/lamp-1.jpg",
    shopId: "shop-gadgetbazar",
    options: [["Black", 7], ["White", 5]],
    soldCount: 21,
    daysAgo: 10,
  },
  {
    id: "gb-glow-bulb",
    name: "Glow Smart Bulb",
    brand: "Glow",
    category: "lights",
    price: 18000,
    description:
      "Energy-saving smart LED bulb with warm and cool white tones. Control brightness and schedules right from your phone.",
    image: "/gadgets/bulb-1.jpg",
    shopId: "shop-gadgetbazar",
    options: [["E27", 14], ["GU10", 10]],
    soldCount: 26,
    daysAgo: 11,
  },
  {
    id: "gb-mechtype",
    name: "MechType Wireless Keyboard",
    brand: "MechType",
    category: "accessories",
    price: 54000,
    description:
      "Tactile mechanical keyboard with a compact layout, crisp keycaps and reliable wireless connectivity for your desk setup.",
    image: "/gadgets/keyboard-1.jpg",
    shopId: "shop-gadgetbazar",
    options: [["Blue", 5], ["Red", 5]],
    soldCount: 15,
    daysAgo: 12,
  },
  {
    id: "gb-silentclick",
    name: "SilentClick Wireless Mouse",
    brand: "SilentClick",
    category: "accessories",
    price: 22000,
    description:
      "Ergonomic wireless mouse with quiet clicks, smooth tracking and a long-lasting battery for office and home use.",
    image: "/gadgets/mouse-1.jpg",
    shopId: "shop-gadgetbazar",
    options: [["Graphite", 8]],
    soldCount: 19,
    daysAgo: 13,
  },
  {
    id: "gb-orbit-se",
    name: "Orbit Smartwatch SE",
    brand: "Orbit",
    category: "smartwatches",
    price: 96000,
    description:
      "A lightweight everyday smartwatch with heart-rate tracking, sleep insights, message alerts and a comfortable sport band.",
    image: "/gadgets/watch-3.jpg",
    shopId: "shop-gadgetbazar",
    options: [["41mm", 7], ["45mm", 4]],
    soldCount: 28,
    daysAgo: 14,
  },
];

function toLocalProduct(seed: Seed): Product {
  const shop = shopById.get(seed.shopId);
  const sizes = optionStock(seed.options);
  const totalQuantity = sizes.reduce((sum, item) => sum + item.quantity, 0);
  return {
    id: seed.id,
    name: seed.name,
    brand: seed.brand,
    category: seed.category,
    description: seed.description,
    price: seed.price,
    images: [seed.image],
    imageDetails: [{ id: `${seed.id}-image`, url: seed.image }],
    sizes,
    availableSizes: sizes.filter((item) => item.quantity > 0).map((item) => item.size),
    totalQuantity,
    inStock: totalQuantity > 0,
    status: "active",
    shopId: seed.shopId,
    shop,
    createdAt: new Date(Date.now() - seed.daysAgo * 86400000).toISOString(),
  };
}

export const localProducts: Product[] = seeds.map(toLocalProduct);

const soldCounts = new Map(seeds.map((seed) => [seed.id, seed.soldCount]));

export function localProductById(id: string) {
  return localProducts.find((product) => product.id === id) ?? null;
}

export function localShopById(id: string) {
  const shop = shopById.get(id);
  if (!shop) return null;
  const productCount = localProducts.filter((product) => product.shopId === id).length;
  return { shop, productCount };
}

export function queryLocalShops(params: { q?: string; page?: number; limit?: number } = {}) {
  const q = params.q?.trim().toLowerCase();
  let list = [...shops];
  if (q) {
    list = list.filter(
      (shop) =>
        shop.name.toLowerCase().includes(q) ||
        shop.doorNumber.toLowerCase().includes(q) ||
        shop.description.toLowerCase().includes(q),
    );
  }
  list.sort((a, b) => a.name.localeCompare(b.name));
  const limit = Math.max(1, params.limit ?? 100);
  const page = Math.max(1, params.page ?? 1);
  const start = (page - 1) * limit;
  const paged = list.slice(start, start + limit);
  const meta: PageMeta = {
    total: list.length,
    page,
    limit,
    pages: Math.max(1, Math.ceil(list.length / limit)),
    hasMore: start + limit < list.length,
  };
  return { shops: paged, meta };
}

export function queryLocalProducts(params: ProductQuery = {}): { products: Product[]; meta: PageMeta } {
  let list = localProducts.filter((product) => product.status === "active");
  const q = params.q?.trim().toLowerCase();
  if (q) {
    list = list.filter((product) =>
      `${product.name} ${product.brand} ${product.category} ${product.description}`.toLowerCase().includes(q),
    );
  }
  if (params.shop) list = list.filter((product) => product.shopId === params.shop);
  if (params.category) list = list.filter((product) => product.category === params.category);
  if (params.inStock !== undefined) list = list.filter((product) => product.inStock === params.inStock);
  if (params.minPrice !== undefined) list = list.filter((product) => product.price >= params.minPrice!);
  if (params.maxPrice !== undefined) list = list.filter((product) => product.price <= params.maxPrice!);

  switch (params.sort) {
    case "price_asc":
      list.sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      list.sort((a, b) => b.price - a.price);
      break;
    case "popular":
      list.sort(
        (a, b) =>
          (soldCounts.get(b.id) ?? 0) - (soldCounts.get(a.id) ?? 0) ||
          (b.createdAt ?? "").localeCompare(a.createdAt ?? ""),
      );
      break;
    default:
      list.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  }

  const limit = Math.max(1, params.limit ?? 12);
  const page = Math.max(1, params.page ?? 1);
  const start = (page - 1) * limit;
  const paged = list.slice(start, start + limit);
  const meta: PageMeta = {
    total: list.length,
    page,
    limit,
    pages: Math.max(1, Math.ceil(list.length / limit)),
    hasMore: start + limit < list.length,
  };
  return { products: paged, meta };
}
