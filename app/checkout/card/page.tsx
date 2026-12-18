import { Suspense } from "react";
import Breadcrumb from "../../components/BreadCrumb";
import CheckoutCardPage from "../../components/CheckoutCardPage";

export const metadata = { title: "Card payment | Devicetechmart" };

export default function CardPaymentPage() {
  return (
    <main className="wrapper py-8 md:py-12">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Cart", href: "/cart" },
          { label: "Checkout", href: "/checkout" },
          { label: "Card payment" },
        ]}
      />
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Card payment</h1>
      <Suspense fallback={<p className="py-16 text-sm text-muted">Loading card payment…</p>}>
        <CheckoutCardPage />
      </Suspense>
    </main>
  );
}
