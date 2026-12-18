export type {
  Product,
  Shop,
  Order,
  Checkout,
  CheckoutStatus,
  CheckoutPaymentStatus,
  CheckoutMessage,
  Customer,
  Seller,
  OrderStatus,
  Payment,
  PaymentStatus,
  PaymentIntentResult,
  CheckoutPaymentSummary,
  SizeStock,
} from "./api";
export {
  money,
  statusLabel,
  checkoutStatusLabel,
  paymentStatusLabel,
  sellerTransitions,
  sellerTransitionsFor,
} from "./api";

// Static marketing copy. Everything about the catalogue comes from the API
// (with the curated electronics fallback in ./catalogue).
export const faqs = [
  {
    q: "What is Devicetechmart?",
    a: "Devicetechmart is a single independent electronics store in Kigali. We curate and sell every gadget in our catalogue ourselves, from one store — Store G-01.",
  },
  {
    q: "How much does a gadget cost?",
    a: "You see the exact price on every device before you buy, with no hidden charges. Delivery fees are shown clearly at checkout.",
  },
  {
    q: "Where can I buy?",
    a: "Buy online from Devicetechmart and choose delivery, or collect your order in person from our store at Store G-01.",
  },
  {
    q: "How do I cancel an order?",
    a: "Open your orders and select Cancel before Devicetechmart marks the order ready.",
  },
  {
    q: "What can I buy on Devicetechmart?",
    a: "Smartwatches, laptops, phones, headphones, JBL speakers, chargers, power banks, smart lights and more — all from our store.",
  },
  {
    q: "Do devices come with options?",
    a: "Yes. We list the available colours, sizes or storage options on each product page so you can pick the right variant.",
  },
];

export const heroFallback = [
  { id: "h1", label: "TechFit Pro Smartwatch", image: "/gadgets/watch-2.jpg" },
  { id: "h2", label: "Pulse Beat ANC Headphones", image: "/gadgets/headphones-2.jpg" },
  { id: "h3", label: "JBL Flip 6 Speaker", image: "/gadgets/speaker-2.jpg" },
  { id: "h4", label: "NovaBook Air Laptop", image: "/gadgets/laptop-1.jpg" },
  { id: "h5", label: "Pixel X Pro 5G", image: "/gadgets/phone-1.jpg" },
];
