import SectionHeader from "./SectionHeader";
import ProductGrid from "./ProductGrid";
import type { Product } from "../lib/data";

export default function ProductSection({
  title,
  subtitle,
  products,
}: {
  title: string;
  subtitle?: string;
  products: Product[];
}) {
  return (
    <section className="wrapper py-12 md:py-16">
      <SectionHeader title={title} subtitle={subtitle} />
      <ProductGrid products={products} />
    </section>
  );
}
