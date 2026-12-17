import Link from "next/link";
import { ArrowUpRight } from "./Icons";

export default function SectionHeader({
  title,
  subtitle,
  href = "/collection",
}: {
  title: string;
  subtitle?: string;
  href?: string;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-ink md:text-[32px]">{title}</h2>
        {subtitle && <p className="mt-2 max-w-lg text-[13px] leading-relaxed text-muted">{subtitle}</p>}
      </div>
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-white px-4 py-2 text-[11px] font-bold text-ink transition-colors hover:border-brand hover:text-brand"
      >
        Explore More <ArrowUpRight className="size-2.5" />
      </Link>
    </div>
  );
}
