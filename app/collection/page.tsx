import CollectionBrowser from "../components/CollectionBrowser";
import Breadcrumb from "../components/BreadCrumb";

export const metadata = { title: "Electronics Collection | Devicetechmart" };

export default function CollectionPage() {
  return (
    <main className="wrapper py-8 md:py-12">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Products" }]} />
      <div className="mb-8 rounded-[28px] bg-[linear-gradient(135deg,#effaff_0%,#dff2fc_100%)] px-6 py-8 md:px-10 md:py-10">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand">Devicetechmart catalogue</span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-[-0.03em] text-ink md:text-[40px]">
          Explore <span className="text-brand">Electronics</span>
        </h1>
        <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-muted">
          Smartwatches, laptops, phones, JBL speakers, chargers, smart lights and more — all curated and
          sold by Devicetechmart.
        </p>
      </div>
      <CollectionBrowser />
    </main>
  );
}
