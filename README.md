# Devicetechmart storefront

Next.js storefront for **Devicetechmart**, a single-vendor electronics store. All catalogue, account, checkout and store-owner data comes from the Express + MongoDB API in [`backend/`](./backend) — there is no mock catalogue in the frontend.

Customers browse one store (Devicetechmart, store `G-01`). There is no store directory, store filter or seller self-registration; legacy `/shops` and `/shops/*` URLs redirect to `/collection`.

## Run locally

```bash
# 1. API (port 5000)
cd backend
npm install
npm run seed   # seeds Devicetechmart, 14 electronics products and a demo customer
npm run dev

# 2. Storefront (port 3000, in another terminal)
cd ..
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The default local setup expects the API at `http://localhost:5000/api`. Set it in `.env.local` if needed:

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000/api
BACKEND_API_URL=http://localhost:5000/api
NEXT_PUBLIC_ADMIN_EMAILS="seller:owner@devicetechmart.test"
```

Browser API calls go through the storefront's own origin (`/backend-api/*`), which Next proxies to the Express API. `next.config.ts` reads `BACKEND_API_URL` (server-only) or `NEXT_PUBLIC_API_URL`, defaulting to the hosted API at `https://gadget-tech-mart-backend.onrender.com/api` when both are unset. Local development points them at `http://localhost:5000/api` via `.env.local`.

Proxying keeps the `httpOnly` session cookie **first-party**. Calling the API domain directly makes it a third-party cookie, which Safari and incognito windows block — login would appear to succeed while every follow-up request returned 401. The API allows the storefront origin through `CLIENT_URL` (`http://localhost:3000` locally). Local cookie settings are `COOKIE_SAMESITE=lax` and `COOKIE_SECURE=false`.

## Demo accounts

After `npm run seed`:

| Role | Email | Password |
|---|---|---|
| Customer | `demo@devicetechmart.test` | `password123` |
| Store owner — Devicetechmart (`G-01`) | `owner@devicetechmart.test` | `password123` |

## What is connected

- **Catalogue** — `/products` for the home page, collection search/filter/sort/pagination and product details. Every product belongs to the Devicetechmart store; `/shops` redirects to `/collection`.
- **Accounts** — customer registration/login and owner-only store login, session lookup, logout and password changes. The storefront no longer exposes seller self-registration.
- **Customer** — profile, marketing consent, checkout (`POST /customer/orders`), checkout history/detail and cancellation.
- **Promo credits** — every customer gets a personal code on the profile and `/account/promo`. Every purchase earns credits once payment is confirmed: the buyer earns 1 credit for every 30,000 RWF of goods (delivery excluded), and when a friend enters the customer's code at checkout, the code owner also earns credits from that order. Customers start spending their credits automatically at checkout only after saving at least seven; the store sets what one credit is worth in the store profile (`creditValue`), the customer's balance is applied to the goods, and delivery is never discounted. Cancelling or fully refunding an order restores the credits used. Full refunds reverse all credits earned from the checkout. Configure the earning threshold with `PROMO_CREDIT_UNIT` / `NEXT_PUBLIC_PROMO_CREDIT_UNIT`, and the redemption threshold with `PROMO_CREDIT_THRESHOLD` / `NEXT_PUBLIC_PROMO_CREDIT_THRESHOLD`.
- **Payments** — checkout offers **Card** and **Mobile Money**. Card payments open a dedicated form at `/checkout/card?ref=…` where the customer enters the card number, expiry date, CVV and cardholder details; the API encrypts them and charges the card through Flutterwave, including PIN/AVS/OTP and 3-D Secure steps. Mobile Money redirects to **Flutterwave's hosted payment page**. Card numbers, CVVs and PINs are never stored: Flutterwave returns the customer to `/checkout?ref=…` after 3-D Secure or Mobile Money, the API verifies the transaction with Flutterwave, and only then marks the checkout paid. The signed webhook is the background confirmation. Refunds are supported when a paid checkout or order is cancelled, and the checkout page resumes an unpaid/failed attempt from the customer's order list.
- **Admin** — `/admin/payouts` shows the platform's available IntouchPay float and sends store earnings to a mobile money number through IntouchPay's deposit endpoint. `/admin/revenue` reports total generated revenue, the store that made sales, and daily amounts. Both pages are limited to the backend `ADMIN_EMAILS` allowlist (optionally prefixed with `customer:` or `seller:`); `NEXT_PUBLIC_ADMIN_EMAILS` mirrors the list for the storefront UI. Locally both are configured as `seller:owner@devicetechmart.test` (development fallback if unset).
- **Store dashboard** — dashboard, store profile, product create/edit/delete, image removal, per-option stock updates, order status transitions and delivery/pickup checkouts under **Deliveries**. Payment status is shown alongside each order/checkout.

Checkout and account pages require a customer account; store tools require the store-owner account and are served under `/seller/*` for backend compatibility. A checkout belongs to the single Devicetechmart store: the API still creates the customer-facing `Checkout` and its `Order`, with one delivery fee (`NEXT_PUBLIC_DELIVERY_FEE`, default `5000`, matching the API default) and final totals always returned by the server.

## Checkout and delivery

1. The customer sees one combined checkout with one delivery fee (free store pickup is also available).
2. The order belongs to the customer's `Checkout`; the store owner prepares it from **Store dashboard → Orders** or **Deliveries** (`/seller/checkouts`).
3. For delivery, the owner marks the order ready for collection, hands it to delivery, then marks it delivered. Pickup orders go ready → completed directly.
4. The checkout moves through `Awaiting store → Store preparing → Ready for collection → Out for delivery → Delivered`. Cancelling an order releases its stock; cancelling the whole pending checkout releases all stock and restores used credits.

Internal API fields and model names (`sizes`, `size`, `shoesBrand`, `doorNumber`, `seller`, `shopName`, `shops`, `shopCount`) are kept for compatibility with existing data and clients, while the storefront presents a single Devicetechmart store.

## Scripts

```bash
npm run dev    # Next.js dev server
npm run build  # production build
npm run lint   # ESLint
```

### Sync the backend to the standalone repo

`backend/` here is the working copy; `/Users/Fiacre/Documents/DOWNTOWN_backend/backend` is the standalone API repo used for deployment. Replace its contents with this copy:

```bash
rsync -av --delete --exclude='.git' /Users/Fiacre/Documents/DOWNTOWN/dt/backend/ /Users/Fiacre/Documents/DOWNTOWN_backend/backend/
```

`--delete` makes the destination an exact mirror, so anything not present in `backend/` (including local-only files) is removed there too. The command only excludes the destination `.git`, so the standalone repo keeps its own history.

## Notes

- Product images uploaded by the store owner go through the API's Cloudinary configuration. The backend `.env` must have real Cloudinary credentials for uploads; the seeded products use local `/public/gadgets` images.
- Payment credentials live in `backend/.env`. Add `FLW_SECRET_KEY`, `FLW_ENCRYPTION_KEY` (a 24-character key) and the webhook secret to enable card and Mobile Money payments. The checkout offers Card and Mobile Money separately: card payments use the dedicated `/checkout/card` form and Flutterwave's direct card charge (cards are charged in `FLW_CURRENCY`, converted from the platform total at `FLW_CARD_EXCHANGE_RATE`), while Mobile Money uses Flutterwave's hosted page in `PLATFORM_CURRENCY` (RWF). Enable both channels in the Flutterwave dashboard and uncheck **Enable Dashboard Payment Options** there if you want the API's per-checkout `payment_options` to apply. Configure the Flutterwave webhook as `https://<your-api-host>/api/payments/webhook/flutterwave` and enter the same value as `FLW_WEBHOOK_SECRET` in the dashboard. IntouchPay remains available for admin store payouts under `/api/intouch/*` (disabled in production unless `INTOUCH_TEST_ROUTES=true`). Set the admin allowlist as `ADMIN_EMAILS="seller:owner@devicetechmart.test"` in `backend/.env`; mirror it with `NEXT_PUBLIC_ADMIN_EMAILS` in the storefront environment for the admin navigation. Currency, callback, sandbox and credential details are in [`backend/README.md`](./backend/README.md).
- The API seeds and session details are documented in [`backend/README.md`](./backend/README.md).
