import Link from "next/link";

export default function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap gap-2 text-[11px] text-muted">
      {items.map((it, i) => (
        <span key={it.label} className="flex gap-2">
          {it.href ? <Link href={it.href} className="hover:text-brand">{it.label}</Link> : <span className="text-ink">{it.label}</span>}
          {i < items.length - 1 && <span aria-hidden>/</span>}
        </span>
      ))}
    </nav>
  );
}