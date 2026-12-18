// Typed client for the Devicetechmart backend.
//
// Browser calls go through /backend-api on the storefront's own origin, which
// next.config.ts proxies to the Express API. This keeps the httpOnly session
// cookie first-party: Safari and incognito windows block third-party cookies,
// so calling the API domain directly made login appear to work while every
// follow-up request (auth/me, orders, seller tools) came back 401.
//
// Server-rendered code has no page origin to resolve a relative URL against, so
// it calls the API directly. Set BACKEND_API_URL (server-only) or
// NEXT_PUBLIC_API_URL to point at a different API.

import {
  isElectronicsCategory,
  localProductById,
  localShopById,
  queryLocalProducts,
  queryLocalShops,
} from "./catalogue";

const DEFAULT_API_URL = "https://gadget-tech-mart-backend.onrender.com/api";

// The public storefront falls back to the curated electronics catalogue when
// the configured API is offline or still serves the legacy shoe catalogue.
// Seller, account, cart and checkout mutations keep talking to the real API.
let localCatalogueActive = false;
const looksLikeShoeShop = (text: string) => /\b(shoe|shoes|sneaker|sneakers|kicks|footwear)\b/i.test(text);
const configuredApiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
const serverApiUrl =
  (process.env.BACKEND_API_URL ?? "").trim() || configuredApiUrl || DEFAULT_API_URL;
// A relative NEXT_PUBLIC_API_URL is already same-origin, so use it as-is.
const browserApiUrl =
  configuredApiUrl && !/^https?:\/\//i.test(configuredApiUrl) ? configuredApiUrl : "/backend-api";

export const API_BASE = (typeof window === "undefined" ? serverApiUrl : browserApiUrl).replace(
  /\/$/,
  "",
);

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

export type SizeStock = { size: string; quantity: number };

export type Shop = {
  id: string;
  name: string;
  doorNumber: string;
  floor: string;
  address: string;
  description: string;
  phone?: string;
  logo?: string;
  // What one customer promo credit is worth at this shop, in the platform
  // currency. 0 means the shop does not accept credits at checkout.
  creditValue: number;
};

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  description: string;
  price: number;
  images: string[];
  imageDetails: { id: string; url: string }[];
  sizes: SizeStock[];
  availableSizes: string[];
  totalQuantity: number;
  inStock: boolean;
  status: string;
  shopId: string;
  shop?: Shop;
  createdAt?: string;
};

export type PageMeta = {
  total: number;
  page: number;
  limit: number;
  pages: number;
  hasMore: boolean;
};

export type ProductQuery = {
  q?: string;
  shop?: string;
  door?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "popular";
  page?: number;
  limit?: number;
};

export type Customer = {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  size: string;
  shoesBrand: string;
  category: string;
  marketingConsent?: { granted: boolean; updatedAt: string | null };
  promoCode?: string;
  promoCredits?: number;
};

export type Seller = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  payoutBankAccount?: string;
  shopName: string;
  doorNumber: string;
  floor: string;
  address: string;
  description: string;
  creditValue: number;
  logo?: { url?: string; publicId?: string };
};

export type Role = "customer" | "seller";
export type Session = { role: Role; admin?: boolean; user: Customer | Seller };

export type OrderItem = {
  productId: string;
  name: string;
  size: string;
  quantity: number;
  unitPrice: number;
  image?: string;
};

export type OrderStatus = "pending" | "confirmed" | "ready" | "collected" | "completed" | "cancelled";

export type CheckoutStatus =
  | "pending"
  | "collecting"
  | "ready_for_collection"
  | "out_for_delivery"
  | "completed"
  | "cancelled";

export type CheckoutPaymentStatus =
  | "unpaid"
  | "processing"
  | "paid"
  | "failed"
  | "partially_refunded"
  | "refunded";

export type PaymentStatus =
  | "requires_payment_method"
  | "requires_confirmation"
  | "requires_action"
  | "processing"
  | "succeeded"
  | "canceled"
  | "failed"
  | "partially_refunded"
  | "refunded";

export type PaymentProvider = "flutterwave" | "stripe" | "mtn" | "intouch";
// "hosted" means a generic Flutterwave page where the customer has not chosen
// card or Mobile Money yet; a dedicated hosted method starts as that method,
// and verification confirms the method that was actually charged.
export type PaymentMethodType = "hosted" | "card" | "mobile_money";
// Method chosen on the storefront before redirecting to Flutterwave's page.
export type HostedPaymentMethod = Exclude<PaymentMethodType, "hosted">;

export type PaymentMethodInfo = {
  brand?: string;
  last4?: string;
  expMonth?: number;
  expYear?: number;
};

export type PaymentRefund = {
  refundId: string;
  amountMinor: number;
  amount: number;
  currency: string;
  providerAmountMinor?: number;
  providerAmount?: number;
  providerCurrency?: string;
  status: string;
  reason?: string | null;
  createdAt: string;
};

export type Payment = {
  id: string;
  provider: PaymentProvider;
  method?: PaymentMethodType;
  status: PaymentStatus;
  amountMinor: number;
  amount: number;
  amountRefundedMinor: number;
  amountRefunded: number;
  currency: string;
  // What the provider actually charged. Cards may be in USD while the platform
  // total is in RWF; Mobile Money uses RWF.
  providerAmountMinor: number;
  providerAmount: number;
  providerAmountRefundedMinor: number;
  providerCurrency: string;
  // Flutterwave identifiers.
  txRef?: string | null;
  flutterwaveTransactionId?: string | null;
  flutterwaveRef?: string | null;
  providerRedirectUrl?: string | null;
  authMode?: string | null;
  mobileMoneyNetwork?: string | null;
  lastProviderStatus?: string | null;
  paymentIntentId?: string;
  mtnReferenceId?: string | null;
  // Legacy IntouchPay ids kept for older records.
  intouchRequestId?: string | null;
  intouchTransactionId?: string | null;
  intouchProviderStatus?: string | null;
  payerPhone?: string | null;
  paymentMethod?: PaymentMethodInfo;
  receiptUrl?: string | null;
  failureMessage?: string | null;
  refunds: PaymentRefund[];
  paidAt?: string | null;
  createdAt?: string;
};

export type CheckoutPaymentSummary = {
  reference: string;
  total: number;
  currency: string;
  paymentStatus: CheckoutPaymentStatus;
  amountRefundedMinor: number;
  paidAt?: string | null;
  refundedAt?: string | null;
};

export type PaymentAuthorization = {
  mode: string | null;
  fields: string[];
  redirect?: string | null;
  endpoint?: string | null;
};

export type CardInput = {
  cardNumber: string;
  cardCvv: string;
  expiryMonth: string;
  expiryYear: string;
  cardName?: string;
  phone?: string;
};

export type CardAuthorizationInput = {
  mode: string;
  pin?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  zipcode?: string;
};

export type CardPaymentResult = {
  payment: Payment;
  authorization: PaymentAuthorization;
  resumed?: boolean;
};

export type MobileMoneyPaymentResult = {
  payment: Payment;
  provider: "flutterwave";
  providerAmountMinor: number;
  providerCurrency: string;
  authorization: PaymentAuthorization;
  message?: string;
  resumed?: boolean;
};

export type HostedCheckoutResult = {
  payment: Payment;
  // Flutterwave's secure payment page. Redirect the browser here.
  checkoutUrl: string;
  // True when an existing unexpired link was reused for this checkout.
  resumed?: boolean;
};

// Compatibility alias for older imports.
export type PaymentIntentResult = CardPaymentResult;

// Server-side quote for the payment screen. Hosted checkout charges the
// checkout total in the platform currency (RWF). The card/Mobile Money quotes
// are kept for older clients that still use the direct-charge endpoints.
export type PaymentOptions = {
  checkout: { reference: string; total: number; currency: string };
  hosted?: {
    enabled: boolean;
    currency: string;
    amountMinor: number | null;
    testMode?: boolean;
  };
  hostedCard?: {
    enabled: boolean;
    currency: string;
    amountMinor: number | null;
    testMode?: boolean;
  };
  hostedMobileMoney?: {
    enabled: boolean;
    currency: string;
    amountMinor: number | null;
    testMode?: boolean;
  };
  card: {
    enabled: boolean;
    currency: string;
    amountMinor: number | null;
    exchangeRate?: number;
    testMode?: boolean;
  };
  mobileMoney: {
    enabled: boolean;
    currency: string;
    amountMinor: number | null;
    exchangeRate: number;
    phoneCountryCode?: string;
  };
  // Older API responses may still return these shapes; the storefront prefers
  // `card` / `mobileMoney` and falls back when needed.
  stripe?: { enabled: boolean; currency: string; amountMinor: number };
  mtn?: {
    enabled: boolean;
    currency: string;
    amountMinor: number | null;
    exchangeRate: number;
    phoneCountryCode: string;
  };
  intouch?: {
    enabled: boolean;
    currency: string;
    amountMinor: number | null;
    exchangeRate?: number;
    phoneCountryCode?: string;
  };
};

// A Mobile Money quote for the payment-method screen. `amountMinor` follows
// the rest of the API: for RWF it is whole francs multiplied by 100.
export type MobileMoneyQuote = {
  amountMinor: number | null;
  currency: string;
  checkoutCurrency: string;
  phoneCountryCode?: string;
};

// Raw IntouchPay gateway payloads. The backend passes provider fields through,
// so tolerate both the documented names and common aliases.
export type IntouchGatewayResponse = {
  success?: boolean | string;
  message?: string;
  detail?: string;
  responsecode?: string | number;
  status?: string;
  transactionstatus?: string;
  transaction_status?: string;
  transactionid?: string | number;
  transaction_id?: string | number;
  requesttransactionid?: string | number;
  requesttransaction_id?: string | number;
  referenceid?: string | number;
  balance?: string | number;
  availablebalance?: string | number;
  amount?: string | number;
  provider?: { code?: string; name?: string } | string;
  data?: Record<string, unknown>;
  [key: string]: unknown;
};

export type IntouchRequestPayment = {
  amount: number;
  phone: string;
  requesttransactionid: string;
  callbackurl?: string;
};

export type IntouchDepositRequest = {
  amount: number;
  phone: string;
  reason?: string;
  withdrawcharge?: number;
  requesttransactionid?: string;
};

export type IntouchStatusRequest = {
  requesttransactionid: string;
  transactionid: string;
};

export type CheckoutMessage = {
  id: string;
  role: "seller" | "system";
  name: string;
  body: string;
  createdAt: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  checkoutRef: string;
  status: OrderStatus;
  fulfilment: "delivery" | "pickup";
  subtotal: number;
  creditDiscount: number;
  creditsRedeemed: number;
  deliveryFee: number;
  total: number;
  contact: { name: string; phone: string; email?: string };
  deliveryAddress?: { line1: string; city: string; notes?: string };
  seller?: Shop;
  checkout?: {
    reference: string;
    status: CheckoutStatus;
    sellerCount: number;
    paymentStatus?: CheckoutPaymentStatus;
    // The merged fee follows the first active shop in the delivery run.
    mergedDeliveryFee?: number;
  };
  items: OrderItem[];
  createdAt: string;
  cancelledAt?: string | null;
};

// One customer checkout across one or more shops. The delivery fee is charged
// once here; the per-shop orders only contain goods.
export type Checkout = {
  id: string;
  reference: string;
  status: CheckoutStatus;
  fulfilment: "delivery" | "pickup";
  subtotal: number;
  creditDiscount: number;
  creditsRedeemed: number;
  deliveryFee: number;
  total: number;
  paymentStatus: CheckoutPaymentStatus;
  paidAt?: string | null;
  amountRefundedMinor?: number;
  refundedAt?: string | null;
  promoCode?: string | null;
  promoCreditsEarned?: number;
  contact: Order["contact"];
  deliveryAddress?: Order["deliveryAddress"];
  orders: Order[];
  shops: Shop[];
  shopCount: number;
  activeCount: number;
  readyCount: number;
  collectedCount: number;
  itemCount: number;
  myOrderId?: string | null;
  myStatus?: OrderStatus | null;
  messageCount: number;
  messages?: CheckoutMessage[];
  createdAt: string;
  updatedAt?: string;
  readyAt?: string | null;
  dispatchedAt?: string | null;
  deliveredAt?: string | null;
  cancelledAt?: string | null;
};

export type OrderInput = {
  items: { productId: string; size: string; quantity: number }[];
  fulfilment: "delivery" | "pickup";
  contact: { name: string; phone: string; email?: string };
  deliveryAddress?: { line1: string; city: string; notes?: string };
  promoCode?: string;
};

export type Consent = { granted: boolean; updatedAt: string | null };

export type PromoHistoryEntry = {
  id: string;
  amount: number;
  kind: "earned" | "reversed";
  code: string;
  note: string;
  checkoutRef: string;
  createdAt: string;
};

export type PromoSummary = {
  promoCode: string;
  credits: number;
  unit: number;
  // Credits required before checkout applies a discount.
  threshold: number;
  currency: string;
  history: PromoHistoryEntry[];
};

type RawAccount = {
  _id?: string;
  id?: string;
  name?: string;
  email?: string;
  phoneNumber?: string;
  size?: string;
  shoesBrand?: string;
  category?: string;
  marketingConsent?: { granted?: boolean; updatedAt?: string | null };
  promoCode?: string;
  promoCredits?: number;
  phone?: string;
  payoutBankAccount?: string;
  shopName?: string;
  doorNumber?: string;
  floor?: string;
  address?: string;
  description?: string;
  creditValue?: number;
  logo?: Seller["logo"];
};

export function toCustomer(raw: RawAccount): Customer {
  return {
    id: idOf(raw as { _id?: string }) || String(raw.id ?? ""),
    name: raw.name ?? "",
    email: raw.email ?? "",
    phoneNumber: raw.phoneNumber ?? "",
    size: raw.size ?? "",
    shoesBrand: raw.shoesBrand ?? "",
    category: raw.category ?? "",
    marketingConsent: raw.marketingConsent
      ? { granted: Boolean(raw.marketingConsent.granted), updatedAt: raw.marketingConsent.updatedAt ?? null }
      : undefined,
    promoCode: raw.promoCode ?? "",
    promoCredits: raw.promoCredits ?? 0,
  };
}

export function toSeller(raw: RawAccount): Seller {
  return {
    id: idOf(raw as { _id?: string }) || String(raw.id ?? ""),
    name: raw.name ?? "",
    email: raw.email ?? "",
    phone: raw.phone,
    payoutBankAccount: raw.payoutBankAccount,
    shopName: raw.shopName ?? "",
    doorNumber: raw.doorNumber ?? "",
    floor: raw.floor ?? "",
    address: raw.address ?? "",
    description: raw.description ?? "",
    creditValue: raw.creditValue ?? 0,
    logo: raw.logo,
  };
}

type RawSession = { role: Role; admin?: boolean; user: RawAccount };

function toSession(raw: RawSession): Session {
  return {
    role: raw.role,
    admin: Boolean(raw.admin),
    user: raw.role === "seller" ? toSeller(raw.user) : toCustomer(raw.user),
  };
}

/* ------------------------------------------------------------------ */
/* Raw shapes + normalisers                                           */
/* ------------------------------------------------------------------ */

type RawShop = {
  _id?: string;
  id?: string;
  name?: string;
  shopName?: string;
  doorNumber?: string;
  floor?: string;
  address?: string;
  description?: string;
  phone?: string;
  creditValue?: number;
  logo?: string | { url?: string };
};

type RawProduct = {
  _id?: string;
  id?: string;
  name: string;
  brand?: string;
  category?: string;
  description?: string;
  price: number;
  images?: { _id?: string; id?: string; url?: string }[];
  sizes?: SizeStock[];
  totalQuantity?: number;
  inStock?: boolean;
  status?: string;
  seller?: string | RawShop;
  createdAt?: string;
};

type RawOrder = {
  _id?: string;
  id?: string;
  orderNumber: string;
  checkoutRef: string;
  status: OrderStatus;
  fulfilment: "delivery" | "pickup";
  subtotal: number;
  creditDiscount?: number;
  creditsRedeemed?: number;
  deliveryFee: number;
  total: number;
  contact: Order["contact"];
  deliveryAddress?: Order["deliveryAddress"];
  seller?: string | RawShop;
  checkout?: string | {
    reference?: string;
    status?: CheckoutStatus;
    paymentStatus?: CheckoutPaymentStatus;
    sellers?: unknown[];
    deliveryFee?: number;
    fulfilment?: "delivery" | "pickup";
    orders?: ({ _id?: string; id?: string; status?: OrderStatus } | string)[];
  };
  items?: {
    product?: string;
    productId?: string;
    name: string;
    size: string;
    quantity: number;
    unitPrice: number;
    image?: string;
  }[];
  createdAt: string;
  cancelledAt?: string | null;
};

type RawCheckoutMessage = {
  _id?: string;
  id?: string;
  role: "seller" | "system";
  name: string;
  body: string;
  createdAt: string;
};

type RawCheckout = {
  _id?: string;
  id?: string;
  reference: string;
  status: CheckoutStatus;
  fulfilment: "delivery" | "pickup";
  subtotal: number;
  creditDiscount?: number;
  creditsRedeemed?: number;
  deliveryFee: number;
  total: number;
  paymentStatus?: CheckoutPaymentStatus;
  paidAt?: string | null;
  amountRefundedMinor?: number;
  refundedAt?: string | null;
  promoCode?: string | null;
  promoCreditsEarned?: number;
  contact: Order["contact"];
  deliveryAddress?: Order["deliveryAddress"];
  orders?: RawOrder[];
  sellers?: RawShop[];
  shops?: Shop[];
  shopCount?: number;
  activeCount?: number;
  readyCount?: number;
  collectedCount?: number;
  itemCount?: number;
  myOrderId?: string | null;
  myStatus?: OrderStatus | null;
  messageCount?: number;
  messages?: RawCheckoutMessage[];
  createdAt: string;
  updatedAt?: string;
  readyAt?: string | null;
  dispatchedAt?: string | null;
  deliveredAt?: string | null;
  cancelledAt?: string | null;
};

type RawPayment = {
  _id?: string;
  id?: string;
  provider?: PaymentProvider;
  method?: PaymentMethodType;
  status: PaymentStatus;
  amountMinor?: number;
  amount?: number;
  amountRefundedMinor?: number;
  amountRefunded?: number;
  currency?: string;
  providerAmountMinor?: number;
  providerAmount?: number;
  providerAmountRefundedMinor?: number;
  providerCurrency?: string;
  txRef?: string | null;
  flutterwaveTransactionId?: string | null;
  flutterwaveRef?: string | null;
  providerRedirectUrl?: string | null;
  authMode?: string | null;
  mobileMoneyNetwork?: string | null;
  lastProviderStatus?: string | null;
  paymentIntentId?: string;
  mtnReferenceId?: string | null;
  intouchRequestId?: string | null;
  intouchTransactionId?: string | null;
  intouchProviderStatus?: string | null;
  payerPhone?: string | null;
  paymentMethod?: PaymentMethodInfo;
  receiptUrl?: string | null;
  failureMessage?: string | null;
  refunds?: {
    refundId: string;
    amountMinor?: number;
    amount?: number;
    currency?: string;
    providerAmountMinor?: number;
    providerAmount?: number;
    providerCurrency?: string;
    status: string;
    reason?: string | null;
    createdAt?: string;
  }[];
  paidAt?: string | null;
  createdAt?: string;
};

const idOf = (value?: string | { _id?: string } | null) =>
  typeof value === "string" ? value : (value?._id ?? "");

const logoUrl = (logo?: string | { url?: string }) => (typeof logo === "string" ? logo : logo?.url);

export function toShop(raw: RawShop): Shop {
  return {
    id: idOf(raw as { _id?: string }) || String(raw.id ?? ""),
    name: raw.shopName || raw.name || "Shop",
    doorNumber: raw.doorNumber ?? "",
    floor: raw.floor ?? "",
    address: raw.address ?? "",
    description: raw.description ?? "",
    phone: raw.phone,
    creditValue: raw.creditValue ?? 0,
    logo: logoUrl(raw.logo),
  };
}

export function toProduct(raw: RawProduct): Product {
  const sizes = (raw.sizes ?? []).map((s) => ({ size: s.size, quantity: s.quantity }));
  const images = (raw.images ?? [])
    .map((image) => image?.url)
    .filter((url): url is string => Boolean(url));
  const imageDetails = (raw.images ?? []).flatMap((image) =>
    image?.url ? [{ id: idOf(image as { _id?: string }) || String(image.id ?? ""), url: image.url }] : [],
  );
  const seller = typeof raw.seller === "object" && raw.seller ? toShop(raw.seller) : undefined;

  return {
    id: idOf(raw as { _id?: string }) || String(raw.id ?? ""),
    name: raw.name,
    brand: raw.brand ?? "",
    category: raw.category ?? "other",
    description: raw.description ?? "",
    price: raw.price,
    images,
    imageDetails,
    sizes,
    availableSizes: sizes.filter((s) => s.quantity > 0).map((s) => s.size),
    totalQuantity: raw.totalQuantity ?? sizes.reduce((sum, s) => sum + s.quantity, 0),
    inStock: raw.inStock ?? (raw.totalQuantity ?? 0) > 0,
    status: raw.status ?? "active",
    shopId: idOf(raw.seller),
    shop: seller,
    createdAt: raw.createdAt,
  };
}

export function toOrder(raw: RawOrder): Order {
  const checkoutRaw = typeof raw.checkout === "object" && raw.checkout ? raw.checkout : undefined;
  const id = idOf(raw as { _id?: string }) || String(raw.id ?? "");
  const checkoutOrders = Array.isArray(checkoutRaw?.orders) ? checkoutRaw.orders : [];
  const firstActive = checkoutOrders.find((entry) =>
    typeof entry === "string" ? true : entry?.status !== "cancelled",
  );
  const firstActiveId = firstActive
    ? typeof firstActive === "string"
      ? firstActive
      : idOf(firstActive)
    : "";
  const mergedDeliveryFee =
    checkoutRaw?.fulfilment === "delivery" && firstActiveId === id
      ? (checkoutRaw.deliveryFee ?? 0)
      : 0;

  return {
    id,
    orderNumber: raw.orderNumber,
    checkoutRef: raw.checkoutRef,
    status: raw.status,
    fulfilment: raw.fulfilment,
    subtotal: raw.subtotal,
    creditDiscount: raw.creditDiscount ?? 0,
    creditsRedeemed: raw.creditsRedeemed ?? 0,
    deliveryFee: raw.deliveryFee,
    total: raw.total,
    contact: raw.contact,
    deliveryAddress: raw.deliveryAddress,
    seller: typeof raw.seller === "object" && raw.seller ? toShop(raw.seller) : undefined,
    checkout: checkoutRaw
      ? {
          reference: checkoutRaw.reference ?? raw.checkoutRef,
          status: checkoutRaw.status ?? "pending",
          sellerCount: Array.isArray(checkoutRaw.sellers) ? checkoutRaw.sellers.length : 0,
          paymentStatus: checkoutRaw.paymentStatus,
          mergedDeliveryFee,
        }
      : undefined,
    items: (raw.items ?? []).map((item) => ({
      productId: idOf(item.product) || item.productId || "",
      name: item.name,
      size: item.size,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      image: item.image,
    })),
    createdAt: raw.createdAt,
    cancelledAt: raw.cancelledAt,
  };
}

export function toCheckout(raw: RawCheckout): Checkout {
  const orders = (raw.orders ?? []).map(toOrder);
  const shops = (raw.shops ?? []).map(toShop);
  if (!shops.length) {
    for (const seller of raw.sellers ?? []) shops.push(toShop(seller));
  }
  const active = orders.filter((order) => order.status !== "cancelled");

  return {
    id: idOf(raw as { _id?: string }) || String(raw.id ?? ""),
    reference: raw.reference,
    status: raw.status,
    fulfilment: raw.fulfilment,
    subtotal: raw.subtotal,
    creditDiscount: raw.creditDiscount ?? 0,
    creditsRedeemed: raw.creditsRedeemed ?? 0,
    deliveryFee: raw.deliveryFee,
    total: raw.total,
    paymentStatus: raw.paymentStatus ?? "unpaid",
    paidAt: raw.paidAt,
    amountRefundedMinor: raw.amountRefundedMinor ?? 0,
    refundedAt: raw.refundedAt,
    promoCode: raw.promoCode ?? null,
    promoCreditsEarned: raw.promoCreditsEarned ?? 0,
    contact: raw.contact,
    deliveryAddress: raw.deliveryAddress,
    orders,
    shops,
    shopCount: raw.shopCount ?? shops.length,
    activeCount: raw.activeCount ?? active.length,
    readyCount:
      raw.readyCount ?? active.filter((order) => ["ready", "collected", "completed"].includes(order.status)).length,
    collectedCount:
      raw.collectedCount ?? active.filter((order) => ["collected", "completed"].includes(order.status)).length,
    itemCount:
      raw.itemCount ??
      active.reduce((sum, order) => sum + order.items.reduce((lineSum, item) => lineSum + item.quantity, 0), 0),
    myOrderId: raw.myOrderId,
    myStatus: raw.myStatus,
    messageCount: raw.messageCount ?? raw.messages?.length ?? 0,
    messages: raw.messages?.map((message) => ({
      id: idOf(message as { _id?: string }) || String(message.id ?? ""),
      role: message.role,
      name: message.name,
      body: message.body,
      createdAt: message.createdAt,
    })),
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
    readyAt: raw.readyAt,
    dispatchedAt: raw.dispatchedAt,
    deliveredAt: raw.deliveredAt,
    cancelledAt: raw.cancelledAt,
  };
}

export function toPayment(raw: RawPayment): Payment {
  const amountMinor = raw.amountMinor ?? Math.round((raw.amount ?? 0) * 100);
  const refundedMinor = raw.amountRefundedMinor ?? Math.round((raw.amountRefunded ?? 0) * 100);
  const providerAmountMinor =
    raw.providerAmountMinor ?? Math.round((raw.providerAmount ?? raw.amount ?? 0) * 100);
  const currency = raw.currency ?? BASE_CURRENCY.toLowerCase();
  return {
    id: idOf(raw as { _id?: string }) || String(raw.id ?? ""),
    provider: raw.provider ?? "flutterwave",
    method: raw.method ?? (raw.payerPhone ? "mobile_money" : "card"),
    status: raw.status,
    amountMinor,
    amount: amountMinor / 100,
    amountRefundedMinor: refundedMinor,
    amountRefunded: refundedMinor / 100,
    currency,
    providerAmountMinor,
    providerAmount: providerAmountMinor / 100,
    providerAmountRefundedMinor: raw.providerAmountRefundedMinor ?? 0,
    providerCurrency: raw.providerCurrency ?? currency,
    txRef: raw.txRef ?? null,
    flutterwaveTransactionId: raw.flutterwaveTransactionId ?? null,
    flutterwaveRef: raw.flutterwaveRef ?? null,
    providerRedirectUrl: raw.providerRedirectUrl ?? null,
    authMode: raw.authMode ?? null,
    mobileMoneyNetwork: raw.mobileMoneyNetwork ?? null,
    lastProviderStatus: raw.lastProviderStatus ?? null,
    paymentIntentId: raw.paymentIntentId,
    mtnReferenceId: raw.mtnReferenceId ?? null,
    intouchRequestId: raw.intouchRequestId ?? null,
    intouchTransactionId: raw.intouchTransactionId ?? null,
    intouchProviderStatus: raw.intouchProviderStatus ?? null,
    payerPhone: raw.payerPhone ?? null,
    paymentMethod: raw.paymentMethod,
    receiptUrl: raw.receiptUrl,
    failureMessage: raw.failureMessage,
    refunds: (raw.refunds ?? []).map((refund) => {
      const refundMinor = refund.amountMinor ?? Math.round((refund.amount ?? 0) * 100);
      const refundProviderMinor =
        refund.providerAmountMinor ?? Math.round((refund.providerAmount ?? refund.amount ?? 0) * 100);
      return {
        refundId: refund.refundId,
        amountMinor: refundMinor,
        amount: refundMinor / 100,
        currency: refund.currency ?? currency,
        providerAmountMinor: refundProviderMinor,
        providerAmount: refundProviderMinor / 100,
        providerCurrency: refund.providerCurrency ?? raw.providerCurrency ?? currency,
        status: refund.status,
        reason: refund.reason ?? null,
        createdAt: refund.createdAt ?? "",
      };
    }),
    paidAt: raw.paidAt,
    createdAt: raw.createdAt,
  };
}

/* ------------------------------------------------------------------ */
/* Core request helper                                                */
/* ------------------------------------------------------------------ */

export class ApiError extends Error {
  status: number;
  details?: { path: string; message: string }[];

  constructor(status: number, message: string, details?: { path: string; message: string }[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

type RequestOptions = Omit<RequestInit, "body"> & {
  json?: unknown;
  body?: BodyInit | null;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { json, headers, ...init } = options;
  const finalHeaders = new Headers(headers);
  let body = init.body;

  if (json !== undefined) {
    finalHeaders.set("Content-Type", "application/json");
    body = JSON.stringify(json);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      body,
      headers: finalHeaders,
      credentials: "include",
    });
  } catch {
    throw new ApiError(0, "Could not reach the Devicetechmart API. Is the backend running?");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.message ?? `Request failed (${response.status}).`,
      data?.details,
    );
  }

  return data as T;
}

function queryString(params: Record<string, string | number | boolean | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "" || value === null) continue;
    search.set(key, String(value));
  }
  const value = search.toString();
  return value ? `?${value}` : "";
}

/* ------------------------------------------------------------------ */
/* Public catalogue                                                   */
/* ------------------------------------------------------------------ */

export async function getProducts(params: ProductQuery = {}): Promise<{ products: Product[]; meta: PageMeta }> {
  if (localCatalogueActive) return queryLocalProducts(params);
  try {
    const data = await request<{ products: RawProduct[]; meta: PageMeta }>(
      `/products${queryString(params as Record<string, string | number | boolean | undefined>)}`,
    );
    const products = data.products.map(toProduct);
    if (products.length && !products.some((product) => isElectronicsCategory(product.category))) {
      localCatalogueActive = true;
      return queryLocalProducts(params);
    }
    return { products, meta: data.meta };
  } catch (error) {
    if (error instanceof ApiError && error.status !== 0) throw error;
    return queryLocalProducts(params);
  }
}

export async function getProduct(id: string): Promise<Product | null> {
  if (localCatalogueActive) return localProductById(id);
  try {
    const data = await request<{ product: RawProduct }>(`/products/${id}`);
    const product = toProduct(data.product);
    if (!isElectronicsCategory(product.category)) {
      localCatalogueActive = true;
      return localProductById(id);
    }
    return product;
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      return localProductById(id);
    }
    if (error instanceof ApiError && error.status === 0) return localProductById(id);
    throw error;
  }
}

export async function getShops(params: { q?: string; page?: number; limit?: number } = {}): Promise<{
  shops: Shop[];
  meta: PageMeta;
}> {
  if (localCatalogueActive) return queryLocalShops(params);
  try {
    const data = await request<{ shops: RawShop[]; meta: PageMeta }>(
      `/shops${queryString(params as Record<string, string | number | boolean | undefined>)}`,
    );
    const shops = data.shops.map(toShop);
    if (shops.some((shop) => looksLikeShoeShop(`${shop.name} ${shop.description}`))) {
      localCatalogueActive = true;
      return queryLocalShops(params);
    }
    return { shops, meta: data.meta };
  } catch (error) {
    if (error instanceof ApiError && error.status !== 0) throw error;
    return queryLocalShops(params);
  }
}

export async function getShop(id: string): Promise<{ shop: Shop; productCount: number } | null> {
  if (localCatalogueActive) return localShopById(id);
  try {
    const data = await request<{ shop: RawShop; productCount: number }>(`/shops/${id}`);
    const shop = toShop(data.shop);
    if (looksLikeShoeShop(`${shop.name} ${shop.description}`)) {
      localCatalogueActive = true;
      return localShopById(id);
    }
    return { shop, productCount: data.productCount };
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      return localShopById(id);
    }
    if (error instanceof ApiError && error.status === 0) return localShopById(id);
    throw error;
  }
}

/* ------------------------------------------------------------------ */
/* Auth                                                               */
/* ------------------------------------------------------------------ */

export const authApi = {
  me: () => request<RawSession>("/auth/me").then(toSession),
  login: (role: Role, email: string, password: string) =>
    request<RawSession>(`/auth/${role}/login`, { method: "POST", json: { email, password } }).then(toSession),
  registerCustomer: (payload: {
    name: string;
    email: string;
    phoneNumber: string;
    password: string;
    size: string;
    shoesBrand: string;
    category: string;
    marketingConsent?: boolean;
  }) => request<RawSession>("/auth/customer/register", { method: "POST", json: payload }).then(toSession),
  registerSeller: (payload: {
    name: string;
    email: string;
    password: string;
    payoutBankAccount: string;
    shopName?: string;
    phone?: string;
    doorNumber?: string;
    floor?: string;
    address?: string;
    description?: string;
  }) => request<RawSession>("/auth/seller/register", { method: "POST", json: payload }).then(toSession),
  logout: () => request<{ success: boolean; message: string }>("/auth/logout", { method: "POST" }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ success: boolean; message: string }>("/auth/change-password", {
      method: "POST",
      json: { currentPassword, newPassword },
    }),
};

/* ------------------------------------------------------------------ */
/* Customer                                                           */
/* ------------------------------------------------------------------ */

export const customerApi = {
  getProfile: () => request<{ customer: RawAccount }>("/customer/profile").then((data) => toCustomer(data.customer)),
  updateProfile: (body: Partial<Pick<Customer, "name" | "phoneNumber" | "size" | "shoesBrand" | "category">>) =>
    request<{ customer: RawAccount }>("/customer/profile", { method: "PATCH", json: body }).then((data) => toCustomer(data.customer)),
  getConsent: () => request<{ consent: Consent }>("/customer/consent"),
  updateConsent: (granted: boolean) =>
    request<{ consent: Consent }>("/customer/consent", { method: "PUT", json: { granted } }),
  getPromo: () => request<{ promo: PromoSummary }>("/customer/promo").then((data) => data.promo),
  listOrders: (params: { status?: OrderStatus; page?: number; limit?: number } = {}) =>
    request<{ orders: RawOrder[]; meta: PageMeta }>(`/customer/orders${queryString(params)}`).then((data) => ({
      orders: data.orders.map(toOrder),
      meta: data.meta,
    })),
  getOrder: (id: string) =>
    request<{ order: RawOrder }>(`/customer/orders/${id}`).then((data) => toOrder(data.order)),
  createOrder: (body: OrderInput) =>
    request<{ checkoutRef: string; checkout?: RawCheckout; orders: RawOrder[] }>("/customer/orders", {
      method: "POST",
      json: body,
    }).then((data) => ({
      checkoutRef: data.checkoutRef,
      checkout: data.checkout ? toCheckout(data.checkout) : null,
      orders: data.orders.map(toOrder),
    })),
  cancelOrder: (id: string) =>
    request<{ order: RawOrder }>(`/customer/orders/${id}/cancel`, { method: "PATCH" }).then((data) =>
      toOrder(data.order),
    ),
  listCheckouts: (params: { status?: CheckoutStatus; page?: number; limit?: number } = {}) =>
    request<{ checkouts: RawCheckout[]; meta: PageMeta }>(`/customer/checkouts${queryString(params)}`).then((data) => ({
      checkouts: data.checkouts.map(toCheckout),
      meta: data.meta,
    })),
  getCheckout: (reference: string) =>
    request<{ checkout: RawCheckout }>(`/customer/checkouts/${encodeURIComponent(reference)}`).then((data) =>
      toCheckout(data.checkout),
    ),
  cancelCheckout: (reference: string) =>
    request<{ checkout: RawCheckout }>(`/customer/checkouts/${encodeURIComponent(reference)}/cancel`, {
      method: "PATCH",
    }).then((data) => toCheckout(data.checkout)),
};

const toAuthorization = (raw?: Partial<PaymentAuthorization> | null): PaymentAuthorization => ({
  mode: raw?.mode ?? null,
  fields: Array.isArray(raw?.fields) ? raw.fields : [],
  redirect: raw?.redirect ?? null,
  endpoint: raw?.endpoint ?? null,
});

type RawHostedCheckout = {
  payment: RawPayment;
  checkoutUrl: string;
  resumed?: boolean;
};

function requestHostedCheckout(path: string, method?: HostedPaymentMethod) {
  return request<RawHostedCheckout>(path, {
    method: "POST",
    ...(method ? { json: { method } } : {}),
  }).then<HostedCheckoutResult>((data) => ({
    payment: toPayment(data.payment),
    checkoutUrl: data.checkoutUrl,
    resumed: data.resumed,
  }));
}

export const paymentsApi = {
  options: (reference: string) =>
    request<PaymentOptions>(`/payments/checkout/${encodeURIComponent(reference)}/options`),
  // Creates (or resumes) a Flutterwave hosted checkout. Send the browser to
  // `checkoutUrl`; Flutterwave returns the customer to /checkout?ref=...&paid=1.
  hosted: (reference: string, method?: HostedPaymentMethod) =>
    requestHostedCheckout(`/payments/checkout/${encodeURIComponent(reference)}/hosted`, method),
  // Card-only hosted page. The customer enters card details on Flutterwave.
  hostedCard: (reference: string) =>
    requestHostedCheckout(`/payments/checkout/${encodeURIComponent(reference)}/hosted-card`),
  // Mobile-Money-only hosted page. The customer approves the wallet prompt.
  hostedMobileMoney: (reference: string) =>
    requestHostedCheckout(`/payments/checkout/${encodeURIComponent(reference)}/hosted-mobile-money`),
  list: (params: { status?: PaymentStatus; page?: number; limit?: number } = {}) =>
    request<{ payments: RawPayment[]; meta: PageMeta }>(`/payments${queryString(params)}`).then((data) => ({
      payments: data.payments.map(toPayment),
      meta: data.meta,
    })),
  // Starts a Flutterwave direct card charge. Flutterwave answers with the next
  // authorization step (pin / avs / otp / redirect) or with a settled payment.
  card: (reference: string, card: CardInput) =>
    request<{ payment: RawPayment; authorization?: Partial<PaymentAuthorization>; resumed?: boolean }>(
      `/payments/checkout/${encodeURIComponent(reference)}/card`,
      { method: "POST", json: { card } },
    ).then((data) => ({
      payment: toPayment(data.payment),
      authorization: toAuthorization(data.authorization),
      resumed: data.resumed,
    })),
  authorizeCard: (reference: string, card: CardInput, authorization: CardAuthorizationInput) =>
    request<{ payment: RawPayment; authorization?: Partial<PaymentAuthorization> }>(
      `/payments/checkout/${encodeURIComponent(reference)}/card/authorize`,
      { method: "POST", json: { card, authorization } },
    ).then((data) => ({
      payment: toPayment(data.payment),
      authorization: toAuthorization(data.authorization),
    })),
  validateCard: (reference: string, otp: string) =>
    request<{ payment: RawPayment; authorization?: Partial<PaymentAuthorization> }>(
      `/payments/checkout/${encodeURIComponent(reference)}/card/validate`,
      { method: "POST", json: { otp } },
    ).then((data) => ({
      payment: toPayment(data.payment),
      authorization: toAuthorization(data.authorization),
    })),
  mobileMoney: (reference: string, phone: string) =>
    request<{
      payment: RawPayment;
      provider: "flutterwave";
      providerAmountMinor: number;
      providerCurrency: string;
      authorization?: Partial<PaymentAuthorization>;
      message?: string;
      resumed?: boolean;
    }>(`/payments/checkout/${encodeURIComponent(reference)}/mobile-money`, {
      method: "POST",
      json: { phone },
    }).then((data) => ({
      payment: toPayment(data.payment),
      provider: data.provider,
      providerAmountMinor: data.providerAmountMinor,
      providerCurrency: data.providerCurrency,
      authorization: toAuthorization(data.authorization),
      message: data.message,
      resumed: data.resumed,
    })),
  get: (reference: string) =>
    request<{ payment: RawPayment | null; checkout: CheckoutPaymentSummary }>(
      `/payments/checkout/${encodeURIComponent(reference)}`,
    ).then((data) => ({
      payment: data.payment ? toPayment(data.payment) : null,
      checkout: data.checkout,
    })),
  sync: (reference: string) =>
    request<{ payment: RawPayment; checkout: CheckoutPaymentSummary }>(
      `/payments/checkout/${encodeURIComponent(reference)}/sync`,
      { method: "POST" },
    ).then((data) => ({
      payment: toPayment(data.payment),
      checkout: data.checkout,
    })),
};

/* ------------------------------------------------------------------ */
/* IntouchPay (MTN Mobile Money)                                      */
/* ------------------------------------------------------------------ */

export const INTOUCH_CURRENCY = (process.env.NEXT_PUBLIC_INTOUCH_CURRENCY ?? "RWF").toUpperCase();
export const INTOUCH_EXCHANGE_RATE = Number(process.env.NEXT_PUBLIC_INTOUCH_EXCHANGE_RATE ?? 1477);

const ZERO_DECIMAL_CURRENCIES = new Set([
  "BIF",
  "DJF",
  "GNF",
  "JPY",
  "KMF",
  "KRW",
  "PYG",
  "RWF",
  "UGX",
  "VND",
  "VUV",
  "XAF",
  "XOF",
  "XPF",
]);

export function intouchMessage(data: IntouchGatewayResponse | null | undefined, fallback = "") {
  const value = data?.message ?? data?.detail;
  if (typeof value === "string" && value.trim()) return value.trim();
  if (value && typeof value === "object") return JSON.stringify(value);
  return fallback;
}

function intouchFailed(data: IntouchGatewayResponse | null | undefined) {
  return data?.success === false || data?.success === "false";
}

async function intouchRequest<T extends IntouchGatewayResponse>(path: string, json: unknown): Promise<T> {
  const data = await request<T>(`/intouch${path}`, { method: "POST", json });
  if (intouchFailed(data)) {
    throw new ApiError(400, intouchMessage(data, "IntouchPay rejected this payment request."));
  }
  return data;
}

export const intouchApi = {
  // Ask IntouchPay to send an MTN Mobile Money approval prompt. This is the
  // customer-to-platform collection endpoint used by checkout.
  requestPayment: (body: IntouchRequestPayment) =>
    intouchRequest<IntouchGatewayResponse>("/request-payment", body),
  // Confirm the authoritative status of the prompt.
  status: (body: IntouchStatusRequest) =>
    intouchRequest<IntouchGatewayResponse>("/transaction-status", body),
  // Pay a seller from the platform's IntouchPay float. Only the admin payouts
  // page uses this endpoint; it is not part of the customer checkout flow.
  requestDeposit: (body: IntouchDepositRequest) =>
    intouchRequest<IntouchGatewayResponse>("/request-deposit", body),
  // Read the platform's available IntouchPay float.
  balance: async () => {
    const data = await request<IntouchGatewayResponse>("/intouch/balance");
    if (intouchFailed(data)) {
      throw new ApiError(400, intouchMessage(data, "Could not read the IntouchPay balance."));
    }
    return data;
  },
};

// The backend already owns the checkout total. Prefer an Intouch quote when it
// is available, otherwise reuse an RWF MTN quote, otherwise convert with the
// configured public rate. This keeps the browser from guessing the charge.
export function intouchQuoteFor(total: number, options?: PaymentOptions | null): MobileMoneyQuote {
  const checkoutCurrency = options?.checkout.currency ?? BASE_CURRENCY.toLowerCase();
  const fromApi = options?.intouch;
  const apiRate = Number(fromApi?.exchangeRate);
  const rate =
    Number.isFinite(apiRate) && apiRate > 0
      ? apiRate
      : ZERO_DECIMAL_CURRENCIES.has(checkoutCurrency.toUpperCase())
        ? 1
        : INTOUCH_EXCHANGE_RATE;

  if (fromApi && fromApi.amountMinor != null && fromApi.amountMinor > 0) {
    return {
      amountMinor: fromApi.amountMinor,
      currency: fromApi.currency || INTOUCH_CURRENCY,
      checkoutCurrency,
      phoneCountryCode: fromApi.phoneCountryCode,
    };
  }

  const legacy = options?.mtn;
  const legacyCurrency = String(legacy?.currency ?? "").toUpperCase();
  if (
    legacy &&
    legacy.amountMinor != null &&
    legacy.amountMinor > 0 &&
    ZERO_DECIMAL_CURRENCIES.has(legacyCurrency)
  ) {
    return {
      amountMinor: legacy.amountMinor,
      currency: legacy.currency,
      checkoutCurrency,
      phoneCountryCode: legacy.phoneCountryCode,
    };
  }

  const amountMinor =
    Number.isFinite(total) && total > 0 && Number.isFinite(rate) && rate > 0
      ? Math.round(total * rate) * 100
      : null;

  return {
    amountMinor,
    currency: fromApi?.currency || INTOUCH_CURRENCY,
    checkoutCurrency,
    phoneCountryCode: fromApi?.phoneCountryCode ?? legacy?.phoneCountryCode,
  };
}

/* ------------------------------------------------------------------ */
/* Admin                                                              */
/* ------------------------------------------------------------------ */

export type AdminRevenueSeller = {
  sellerId: string;
  name: string;
  doorNumber: string;
  payoutBankAccount: string;
  revenue: number;
  orders: number;
};

export type AdminRevenueShop = AdminRevenueSeller & {
  lastSaleAt: string | null;
};

export type AdminRevenueDay = {
  date: string;
  goods: number;
  deliveryFees: number;
  revenue: number;
  orders: number;
  sellers: AdminRevenueSeller[];
};

export type AdminRevenue = {
  currency: string;
  generatedAt: string;
  totals: {
    revenue: number;
    goods: number;
    deliveryFees: number;
    orders: number;
    shops: number;
    days: number;
    deliveryRuns: number;
  };
  shops: AdminRevenueShop[];
  daily: AdminRevenueDay[];
};

export const adminApi = {
  revenue: () => request<AdminRevenue>("/admin/revenue"),
};

/* ------------------------------------------------------------------ */
/* Seller                                                             */
/* ------------------------------------------------------------------ */

export type SellerProductInput = {
  name: string;
  brand?: string;
  category?: string;
  description?: string;
  price: number;
  sizes: SizeStock[];
  lowStockThreshold?: number;
  status?: "active" | "draft" | "archived";
  images?: File[];
};

export function toProductFormData(input: SellerProductInput, isUpdate = false): FormData {
  const form = new FormData();
  if (!isUpdate || input.name) form.set("name", input.name);
  if (input.brand !== undefined) form.set("brand", input.brand);
  if (input.category !== undefined) form.set("category", input.category);
  if (input.description !== undefined) form.set("description", input.description);
  form.set("price", String(input.price));
  form.set("sizes", JSON.stringify(input.sizes));
  if (input.lowStockThreshold !== undefined) form.set("lowStockThreshold", String(input.lowStockThreshold));
  if (input.status !== undefined) form.set("status", input.status);
  for (const file of input.images ?? []) form.append("images", file);
  return form;
}

export const sellerApi = {
  getProfile: () => request<{ seller: RawAccount }>("/seller/profile").then((data) => toSeller(data.seller)),
  updateProfile: (body: Partial<Omit<Seller, "id" | "email" | "logo">>) =>
    request<{ seller: RawAccount }>("/seller/profile", { method: "PATCH", json: body }).then((data) => toSeller(data.seller)),
  listProducts: (params: { q?: string; status?: string; lowStock?: boolean; page?: number; limit?: number } = {}) =>
    request<{ products: RawProduct[]; meta: PageMeta }>(`/seller/products${queryString(params)}`).then((data) => ({
      products: data.products.map(toProduct),
      meta: data.meta,
    })),
  getProduct: (id: string) =>
    request<{ product: RawProduct }>(`/seller/products/${id}`).then((data) => toProduct(data.product)),
  createProduct: (input: SellerProductInput) =>
    request<{ product: RawProduct }>("/seller/products", {
      method: "POST",
      body: toProductFormData(input),
    }).then((data) => toProduct(data.product)),
  updateProduct: (id: string, input: SellerProductInput) =>
    request<{ product: RawProduct }>(`/seller/products/${id}`, {
      method: "PATCH",
      body: toProductFormData(input, true),
    }).then((data) => toProduct(data.product)),
  updateStock: (id: string, updates: SizeStock[]) =>
    request<{ product: RawProduct }>(`/seller/products/${id}/stock`, {
      method: "PATCH",
      json: { updates },
    }).then((data) => toProduct(data.product)),
  removeImage: (id: string, imageId: string) =>
    request<{ product: RawProduct }>(`/seller/products/${id}/images/${imageId}`, { method: "DELETE" }).then((data) =>
      toProduct(data.product),
    ),
  deleteProduct: (id: string) =>
    request<{ success: boolean; message: string }>(`/seller/products/${id}`, { method: "DELETE" }),
  listOrders: (params: { status?: OrderStatus; page?: number; limit?: number } = {}) =>
    request<{ orders: RawOrder[]; meta: PageMeta }>(`/seller/orders${queryString(params)}`).then((data) => ({
      orders: data.orders.map(toOrder),
      meta: data.meta,
    })),
  updateOrderStatus: (id: string, status: Exclude<OrderStatus, "pending">) =>
    request<{ order: RawOrder }>(`/seller/orders/${id}/status`, { method: "PATCH", json: { status } }).then((data) =>
      toOrder(data.order),
    ),
  listCheckouts: (params: { status?: CheckoutStatus; page?: number; limit?: number } = {}) =>
    request<{ checkouts: RawCheckout[]; meta: PageMeta }>(`/seller/checkouts${queryString(params)}`).then((data) => ({
      checkouts: data.checkouts.map(toCheckout),
      meta: data.meta,
    })),
  getCheckout: (reference: string) =>
    request<{ checkout: RawCheckout }>(`/seller/checkouts/${encodeURIComponent(reference)}`).then((data) =>
      toCheckout(data.checkout),
    ),
  sendCheckoutMessage: (reference: string, body: string) =>
    request<{ message: RawCheckoutMessage }>(`/seller/checkouts/${encodeURIComponent(reference)}/messages`, {
      method: "POST",
      json: { body },
    }).then((data) => ({
      id: idOf(data.message) || String(data.message.id ?? ""),
      role: data.message.role,
      name: data.message.name,
      body: data.message.body,
      createdAt: data.message.createdAt,
    })),
};

// The platform prices everything in its base currency (RWF). Card payments for
// international buyers are quoted by the API in the card currency.
export const BASE_CURRENCY = (process.env.NEXT_PUBLIC_CURRENCY ?? "RWF").toUpperCase();

export const money = (value: number) => formatMoney(value, BASE_CURRENCY);

export function formatMoney(value: number, currency: string) {
  const code = currency.toUpperCase();
  const zeroDecimal = ZERO_DECIMAL_CURRENCIES.has(code);
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: zeroDecimal ? 0 : 2,
      maximumFractionDigits: zeroDecimal ? 0 : 2,
    }).format(value);
  } catch {
    return `${zeroDecimal ? Math.round(value).toLocaleString("en-US") : value.toFixed(2)} ${code}`;
  }
}

export const formatMinor = (minor: number, currency: string) => formatMoney(minor / 100, currency);

export const isMobileMoneyProvider = (provider: PaymentProvider | null | undefined) =>
  provider === "mtn" || provider === "intouch";

// Flutterwave is a single provider for both methods, so the method field (or a
// mobile-money phone) decides how the payment should be described.
export const isMobileMoneyPayment = (payment: Payment | null | undefined) =>
  payment?.method === "mobile_money" || isMobileMoneyProvider(payment?.provider);

export const providerLabel = (provider: PaymentProvider | null | undefined) =>
  provider === "flutterwave"
    ? "Flutterwave"
    : provider === "intouch"
      ? "IntouchPay"
      : provider === "mtn"
        ? "MTN Mobile Money"
        : provider === "stripe"
          ? "Stripe"
          : "Flutterwave";

// Human label for a Mobile Money payment, including the network and last four
// digits when the provider sent them back.
export function mobileMoneyLabel(payment: Payment | null | undefined) {
  if (!payment) return "Mobile Money";
  if (payment.provider === "intouch") return "IntouchPay Mobile Money";
  if (payment.provider === "mtn") {
    return `MTN Mobile Money ${maskPhone(payment.payerPhone)}`.trim();
  }
  const network = payment.mobileMoneyNetwork?.trim();
  const base = network ? `${network} Mobile Money` : "Mobile Money";
  const phone = maskPhone(payment.payerPhone);
  return phone ? `${base} ${phone}` : base;
}

// Server-quoted Mobile Money amount, with a safe fallback for older APIs.
export function mobileMoneyQuoteFor(total: number, options?: PaymentOptions | null): MobileMoneyQuote {
  const checkoutCurrency = options?.checkout.currency ?? BASE_CURRENCY.toLowerCase();
  const fromApi = options?.mobileMoney ?? options?.intouch ?? options?.mtn;
  const apiRate = Number(fromApi?.exchangeRate);
  const rate =
    Number.isFinite(apiRate) && apiRate > 0
      ? apiRate
      : ZERO_DECIMAL_CURRENCIES.has(checkoutCurrency.toUpperCase())
        ? 1
        : INTOUCH_EXCHANGE_RATE;

  if (fromApi && fromApi.amountMinor != null && fromApi.amountMinor > 0) {
    return {
      amountMinor: fromApi.amountMinor,
      currency: fromApi.currency || INTOUCH_CURRENCY,
      checkoutCurrency,
      phoneCountryCode: fromApi.phoneCountryCode,
    };
  }

  const amountMinor =
    Number.isFinite(total) && total > 0 && Number.isFinite(rate) && rate > 0
      ? Math.round(total * rate) * 100
      : null;

  return {
    amountMinor,
    currency: fromApi?.currency || INTOUCH_CURRENCY,
    checkoutCurrency,
    phoneCountryCode: fromApi?.phoneCountryCode,
  };
}

export function maskPhone(phone?: string | null) {
  const digits = String(phone ?? "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length <= 4) return digits;
  return `•••• ${digits.slice(-4)}`;
}

export const statusLabel: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  ready: "Ready",
  collected: "Collected",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const checkoutStatusLabel: Record<CheckoutStatus, string> = {
  pending: "Awaiting store",
  collecting: "Store preparing",
  ready_for_collection: "Ready for collection",
  out_for_delivery: "Out for delivery",
  completed: "Delivered",
  cancelled: "Cancelled",
};

export const paymentStatusLabel: Record<CheckoutPaymentStatus, string> = {
  unpaid: "Payment due",
  processing: "Processing payment",
  paid: "Paid",
  failed: "Payment failed",
  partially_refunded: "Partly refunded",
  refunded: "Refunded",
};

// The checkout carries the single merged delivery fee. Display it against the
// first active shop in the run and mark every later shop as included, so the
// per-shop amounts add up to the checkout total.
export function deliveryFeeShopId(checkout: Checkout): string | null {
  if (checkout.fulfilment !== "delivery" || !checkout.deliveryFee) return null;
  const first = checkout.orders.find((order) => order.status !== "cancelled") ?? checkout.orders[0];
  return first?.id ?? null;
}

export function deliveryFeeForOrder(checkout: Checkout, orderId: string): number {
  return deliveryFeeShopId(checkout) === orderId ? checkout.deliveryFee : 0;
}

// Order totals from the API are goods-only for shared checkouts. Include the
// merged fee that follows the first active shop when reporting a sale.
export function orderSaleTotal(order: Order): number {
  return order.total + (order.checkout?.mergedDeliveryFee ?? 0);
}

// Sellers move their own part forward. Delivery orders hand the parcel to the
// shared run first; pickup orders are completed at the shop.
export const sellerTransitionsFor = (
  fulfilment: Order["fulfilment"],
): Record<OrderStatus, Exclude<OrderStatus, "pending">[]> =>
  fulfilment === "delivery"
    ? {
        pending: ["confirmed", "cancelled"],
        confirmed: ["ready", "cancelled"],
        ready: ["collected"],
        collected: ["completed"],
        completed: [],
        cancelled: [],
      }
    : {
        pending: ["confirmed", "cancelled"],
        confirmed: ["ready", "cancelled"],
        ready: ["completed"],
        collected: [],
        completed: [],
        cancelled: [],
      };

export const sellerTransitions = sellerTransitionsFor("pickup");
