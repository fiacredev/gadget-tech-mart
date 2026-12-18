import CartView from "../components/CartView";
import Breadcrumb from "../components/BreadCrumb";

export const metadata = { title: "Cart | Devicetechmart" };

export default function CartPage() {
  return (
    <main className="wrapper py-8 md:py-12">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Cart" }]} />
      <h1 className="mb-8 text-3xl font-bold tracking-tight">Your cart</h1>
      <CartView />
    </main>
  );
}