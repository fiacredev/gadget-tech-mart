import type { Metadata } from "next";
import { Suspense } from "react";
import Hero from "./components/Hero";
import AboutBazar from "./components/AboutBazar";
import ProductSection from "./components/ProductSection";
import BestCollection from "./components/BestCollection";
import PromoBanner from "./components/PromoBanner";
import Testimonials from "./components/Testimonials";
import Faq from "./components/Faq";
import { getProducts } from "./lib/api";

export const metadata: Metadata = {
  title: "GadgetBazar | Smart Electronics & Gadgets Store",
  description:
    "Browse and buy smart electronics from GadgetBazar. Discover smartwatches, laptops, phones, JBL speakers, chargers, lights and more.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
    title: "GadgetBazar | Smart Electronics & Gadgets Store",
    description:
      "Discover smartwatches, laptops, phones, JBL speakers, chargers, lights and more at GadgetBazar.",
  },
};

function SectionSkeleton({ cards = 4 }: { cards?: number }) {
  return (
    <section className="wrapper py-12 md:py-16">
      <div className="mb-8 h-7 w-56 animate-pulse rounded bg-surface" />
      <div className="grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-4">
        {Array.from({ length: cards }, (_, i) => (
          <div key={i}>
            <div className="aspect-square animate-pulse rounded-[22px] bg-surface" />
            <div className="mt-3 h-3 w-3/4 animate-pulse rounded bg-surface" />
            <div className="mt-2 h-3 w-1/3 animate-pulse rounded bg-surface" />
          </div>
        ))}
      </div>
    </section>
  );
}

async function FeaturedHero() {
  const { products } = await getProducts({ sort: "popular", limit: 12 });
  const lead = products.find((product) => product.id === "gb-techfit-pro") ?? products[0];
  const ordered = lead ? [lead, ...products.filter((product) => product.id !== lead.id)] : products;
  const gadgets = ordered.slice(0, 5).map((product) => ({
    id: product.id,
    label: product.name,
    image: product.images[0] ?? "",
    description: product.description,
  }));
  return <Hero gadgets={gadgets} />;
}

async function BestSellersSection() {
  const { products } = await getProducts({ sort: "popular", limit: 4 });
  return <BestCollection products={products} />;
}

async function NewArrivalsSection() {
  const { products } = await getProducts({ sort: "newest", limit: 8 });
  return (
    <ProductSection
      title="New Arrivals"
      subtitle="Fresh gadgets just added to our shelves — from smartwatches to smart lighting."
      products={products}
    />
  );
}

export default function Home() {
  return (
    <main>
      <Suspense fallback={<div className="wrapper min-h-[560px] py-10" />}>
        <FeaturedHero />
      </Suspense>
      <AboutBazar />
      <Suspense fallback={<SectionSkeleton />}>
        <BestSellersSection />
      </Suspense>
      <PromoBanner />
      <Suspense fallback={<SectionSkeleton cards={8} />}>
        <NewArrivalsSection />
      </Suspense>
      <Testimonials />
      <Faq />
    </main>
  );
}
