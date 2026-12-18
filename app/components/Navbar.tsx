import Link from "next/link";
import { Suspense } from "react";
import { SearchIcon } from "./Icons";
import NavLinks from "./NavLinks";
import CartButton from "./CardButton";
import AccountButton from "./AccountButton";

const iconBtn =
  "grid size-9 place-items-center rounded-full border border-black/10 bg-white text-ink transition-colors hover:border-brand hover:text-brand";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-white/85 backdrop-blur">
      <div className="wrapper flex h-[72px] items-center justify-between gap-2 sm:gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2 sm:gap-2.5" aria-label="Devicetechmart home">
          <span className="grid size-9 place-items-center rounded-full bg-brand text-white shadow-[0_8px_18px_-8px_var(--color-brand)]">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 3v8" />
              <path d="M7.2 6.4a7 7 0 1 0 9.6 0" />
            </svg>
          </span>
          <span className="text-base font-extrabold tracking-tight text-ink sm:text-lg">
            Device<span className="text-brand">techmart</span>
          </span>
        </Link>
        <Suspense fallback={<nav aria-label="Main" className="hidden gap-7 text-[13px] md:flex" />}>
          <NavLinks />
        </Suspense>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link href="/collection" className={iconBtn} aria-label="Search gadgets">
            <SearchIcon />
          </Link>
          <CartButton />
          <AccountButton />
        </div>
      </div>
    </header>
  );
}
