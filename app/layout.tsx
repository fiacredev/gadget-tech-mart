import type { Metadata } from "next";
import { Urbanist } from "next/font/google";
import "./globals.css";
import { CartProvider } from "./lib/Cart";
import { AuthProvider } from "./lib/Auth";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist" });

const siteUrl = "https://devicetechmart.fiacrejr.tech";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Devicetechmart | Smart Electronics & Gadgets Store",
  description:
    "Devicetechmart is your one-stop electronics store for smartwatches, laptops, phones, JBL speakers, chargers, lights and more.",
  applicationName: "Devicetechmart",
  keywords: [
    "Devicetechmart",
    "electronics store",
    "buy gadgets online",
    "smartwatches",
    "laptops",
    "JBL speakers",
    "phones",
    "chargers",
    "smart lights",
  ],
  openGraph: {
    type: "website",
    siteName: "Devicetechmart",
    title: "Devicetechmart | Smart Electronics & Gadgets Store",
    description:
      "Discover smartwatches, laptops, phones, JBL speakers, chargers, lights and more at Devicetechmart.",
    url: siteUrl,
  },
  twitter: {
    card: "summary",
    title: "Devicetechmart | Smart Electronics & Gadgets Store",
    description:
      "Discover smartwatches, laptops, phones, JBL speakers, chargers, lights and more on Devicetechmart.",
  },
  verification: {
    google: "oCA-Z8Npg44yQQFx_TsYrfXefMRSy8pJSelrE7LKxbI",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={urbanist.variable}>
      <body className="antialiased">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            {children}
            <Footer />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
