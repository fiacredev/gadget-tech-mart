"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/collection", label: "Products" },
  { href: "/about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

export default function NavLinks() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="hidden items-center gap-7 text-[13px] font-medium text-ink/75 md:flex">
      {links.map((l) => {
        const active =
          l.href === "/"
            ? path === "/"
            : l.href !== "/#contact" && path.startsWith(l.href.split("#")[0]);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`relative transition-colors hover:text-brand ${active ? "font-semibold text-ink" : ""}`}
          >
            {l.label}
            {active && <span className="absolute -bottom-1.5 left-0 h-0.5 w-full rounded-full bg-brand" />}
          </Link>
        );
      })}
    </nav>
  );
}
