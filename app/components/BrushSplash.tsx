"use client";
import { useId } from "react";

// Organic paint-stroke splash used behind product showcase images, matching
// the blue brush texture in the Devicetechmart design.
export default function BrushSplash({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 620 560" fill="none" aria-hidden className={className}>
      <defs>
        <linearGradient id={`${id}-a`} x1="80" y1="80" x2="560" y2="500" gradientUnits="userSpaceOnUse">
          <stop stopColor="currentColor" stopOpacity="0.95" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id={`${id}-b`} x1="160" y1="440" x2="480" y2="120" gradientUnits="userSpaceOnUse">
          <stop stopColor="currentColor" stopOpacity="0.45" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path
        d="M85 368C126 292 228 205 342 160c84-33 176-46 218-8 38 34 14 86-30 130-68 67-190 139-292 174-62 21-124 28-152-2-25-27-19-54-1-86Z"
        fill={`url(#${id}-a)`}
      />
      <path
        d="M118 402c55-45 118-102 196-146 62-35 137-67 190-56 34 7 38 42 10 77-55 70-176 155-282 190-55 18-111 24-132 2-17-18-7-44 18-67Z"
        fill={`url(#${id}-b)`}
      />
      <path d="M520 110c17-8 35 2 35 18s-21 25-35 12c-10-10-9-24 0-30Z" fill="currentColor" opacity="0.8" />
      <circle cx="556" cy="164" r="8" fill="currentColor" opacity="0.55" />
      <circle cx="578" cy="134" r="4" fill="currentColor" opacity="0.6" />
      <circle cx="78" cy="438" r="7" fill="currentColor" opacity="0.55" />
      <circle cx="48" cy="396" r="4" fill="currentColor" opacity="0.45" />
      <circle cx="52" cy="146" r="5" fill="currentColor" opacity="0.35" />
      <path d="M44 188c12-12 34-29 58-38 8-3 12 4 6 9-20 15-38 30-52 45-8 8-18-8-12-16Z" fill="currentColor" opacity="0.3" />
    </svg>
  );
}
