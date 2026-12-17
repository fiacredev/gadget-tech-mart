type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round", viewBox: "0 0 24 24" } as const;

export const SearchIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
);
export const HeartIcon = ({ className = "size-4", filled = false }: P & { filled?: boolean }) => (
  <svg {...base} className={className} aria-hidden fill={filled ? "currentColor" : "none"}><path d="M12 20s-7-4.4-9-9.2C1.8 7.6 3.7 4.5 7 4.5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.3 0 5.2 3.1 4 6.3C19 15.6 12 20 12 20Z" /></svg>
);
export const BagIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
);
export const ArrowUpRight = ({ className = "size-3" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const PlusIcon = ({ className = "size-4", open = false }: P & { open?: boolean }) => (
  <svg {...base} className={`${className} transition-transform duration-200 ${open ? "rotate-45" : ""}`} aria-hidden><path d="M12 5v14M5 12h14" /></svg>
);
export const ChevronIcon = ({ className = "size-3", dir = "right" }: P & { dir?: "left" | "right" }) => (
  <svg {...base} className={className} aria-hidden><path d={dir === "right" ? "m9 6 6 6-6 6" : "m15 6-6 6 6 6"} /></svg>
);
export const LockIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><rect x="4.5" y="10" width="15" height="10" rx="2" /><path d="M8 10V7.5a4 4 0 0 1 8 0V10" /><path d="M12 14v2" /></svg>
);
export const CheckIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="m5 12.5 4.2 4.2L19 7" /></svg>
);
export const ShieldIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M12 3.5 19 6v5.5c0 4.3-2.8 7.5-7 9-4.2-1.5-7-4.7-7-9V6l7-2.5Z" /><path d="m9 12 2 2 4-4" /></svg>
);
export const ClockIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 1.8" /></svg>
);
export const CreditCardIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3 9.5h18M7 14.5h3" /></svg>
);
export const PhoneIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M10.5 5.5h3M11 18.5h2" /></svg>
);
export const MusicIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M9 18V6l10-2v12" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" /></svg>
);
export const MapPinIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.4" /></svg>
);
export const BoltIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M13 2.5 5 13.5h6l-1 8 8-11h-6l1-8Z" /></svg>
);
export const TruckIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></svg>
);
export const HeadsetIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><rect x="3" y="13" width="4" height="6" rx="1.5" /><rect x="17" y="13" width="4" height="6" rx="1.5" /><path d="M19 19a4 4 0 0 1-4 3h-2" /></svg>
);
export const StarIcon = ({ className = "size-4" }: P) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden><path d="m12 2.8 2.8 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17.1 6.4 20l1.1-6.2L2.9 9.4l6.3-.9L12 2.8Z" /></svg>
);
export const WatchIcon = ({ className = "size-4" }: P) => (
  <svg {...base} className={className} aria-hidden><rect x="7" y="6" width="10" height="12" rx="3" /><path d="M9.5 6 9 2.8h6L14.5 6M9.5 18 9 21.2h6L14.5 18" /></svg>
);