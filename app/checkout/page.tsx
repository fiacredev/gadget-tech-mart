import { Suspense } from "react";
import CheckoutForm from "../components/CheckOutForm";
import Breadcrumb from "../components/BreadCrumb";

export const metadata = { title: "Checkout | Devicetechmart" };

export default function CheckoutPage() {
  return (
    <main className="wrapper py-8 md:py-12">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Checkout</h1>
      <Suspense fallback={<p className="py-16 text-sm text-muted">Loading checkout…</p>}>
        <CheckoutForm />
      </Suspense>
    </main>
  );
}
