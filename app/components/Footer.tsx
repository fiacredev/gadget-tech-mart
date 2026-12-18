import Link from "next/link";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/collection" },
  { label: "About", href: "/about" },
  { label: "Cart", href: "/cart" },
];

const serviceLinks = [
  { label: "Help Center", href: "/#faq" },
  { label: "FAQs", href: "/#faq" },
  { label: "Delivery & Pickup", href: "/#faq" },
  { label: "Privacy Policy", href: "/privacy" },
];

const socials = [
  { label: "X", href: "#", d: "M5 4l14 16M19 4 5 20" },
  { label: "Instagram", href: "#", d: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 5.5A3.5 3.5 0 1 0 12 15.5 3.5 3.5 0 0 0 12 8.5ZM17.2 6.8h.01" },
  { label: "Facebook", href: "#", d: "M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z" },
  { label: "LinkedIn", href: "#", d: "M6 9v10M6 5.5v.01M11 19v-6a3 3 0 0 1 6 0v6M11 9v10" },
];

export default function Footer() {
  return (
    <footer id="contact" className="mt-16 border-t border-black/5 bg-[#f7fbfe] text-ink">
      <div className="wrapper py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.25fr_0.8fr_0.9fr_1.15fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5" aria-label="Devicetechmart home">
              <span className="grid size-9 place-items-center rounded-full bg-brand text-white">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M12 3v8" />
                  <path d="M7.2 6.4a7 7 0 1 0 9.6 0" />
                </svg>
              </span>
              <span className="text-lg font-extrabold tracking-tight">
                Device<span className="text-brand">techmart</span>
              </span>
            </Link>
            <h2 className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-brand">Contact Us</h2>
            <ul className="mt-3 space-y-2 text-[12px] leading-relaxed text-muted">
              <li>Devicetechmart Arcade, Kigali</li>
              <li>Kigali, Rwanda</li>
              <li>
                <a href="mailto:hello@devicetechmart.com" className="transition-colors hover:text-brand">
                  hello@devicetechmart.com
                </a>
              </li>
              <li>
                <a href="tel:+250788300100" className="transition-colors hover:text-brand">
                  +250 788 300 100
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Quick Links</h2>
            <ul className="mt-3 space-y-2 text-[12px] text-muted">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-brand">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Customer Service</h2>
            <ul className="mt-3 space-y-2 text-[12px] text-muted">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-brand">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Social Handles</h2>
            <p className="mt-3 text-[12px] text-muted">Find us on social media for new drops and offers.</p>
            <div className="mt-3 flex gap-2">
              {socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  aria-label={social.label}
                  className="grid size-8 place-items-center rounded-full border border-black/10 bg-white text-ink transition-colors hover:border-brand hover:bg-brand hover:text-white"
                >
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={social.d} />
                  </svg>
                </a>
              ))}
            </div>

            <form className="mt-6" aria-label="Newsletter">
              <label htmlFor="footer-email" className="text-xs font-bold">
                Subscribe to our Newsletter
              </label>
              <p className="mt-1 text-[11px] text-muted">Get the latest gadget deals in your inbox.</p>
              <div className="mt-3 flex items-center gap-2 rounded-full border border-black/10 bg-white p-1 pl-4">
                <input
                  id="footer-email"
                  type="email"
                  required
                  placeholder="Your email address"
                  className="min-w-0 flex-1 bg-transparent py-2 text-[12px] outline-none placeholder:text-muted/70"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-brand px-4 py-2 text-[11px] font-bold text-white transition-colors hover:bg-brand-dark"
                >
                  Subscribe
                </button>
              </div>
              <p className="mt-2 text-[10px] text-muted">
                By subscribing you agree to our{" "}
                <Link href="/privacy" className="underline hover:text-brand">
                  Privacy Policy
                </Link>
                .
              </p>
            </form>
          </div>
        </div>
      </div>

      <div className="bg-brand text-white">
        <div className="wrapper flex flex-wrap items-center justify-between gap-3 py-4 text-[11px]">
          <p>© 2026 Devicetechmart. All rights reserved.</p>
          <Link href="/privacy" className="transition-colors hover:text-white/80">
            Privacy Policy
          </Link>
        </div>
      </div>
    </footer>
  );
}
