import Breadcrumb from "../components/BreadCrumb";

export const metadata = { title: "Privacy Policy | Devicetechmart" };

const sections = [
  {
    title: "What we collect",
    body: "When you place an order we collect the contact details you enter at checkout — your name, phone number and, if you provide it, your email address. Delivery orders also need a delivery address.",
  },
  {
    title: "How we use it",
    body: "Your details are used by Devicetechmart to prepare your pickup or delivery order and contact you about it. We do not sell your information.",
  },
  {
    title: "Your cart",
    body: "Your cart is stored in your browser's local storage so it survives a page refresh. Clearing your browser data removes it.",
  },
  {
    title: "Contact",
    body: "Questions about your data can be raised with Devicetechmart using the contact details on our website or the store number shown on your order confirmation.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="wrapper py-8 md:py-12">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]} />
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="mt-2 text-xs text-muted">Last updated November 2026</p>
        <div className="mt-8 space-y-6">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-sm font-bold">{s.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-muted">{s.body}</p>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
