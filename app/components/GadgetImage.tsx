"use client";
import { useState } from "react";
import Image from "next/image";

// Shows a neutral placeholder when a product has no image or the URL fails.
export default function GadgetImage({
  src,
  alt,
  className = "",
  priority = false,
}: {
  src?: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div role="img" aria-label={alt} className={`grid place-items-center text-muted/50 ${className}`}>
        <svg viewBox="0 0 64 64" className="w-1/2" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="16" y="18" width="32" height="32" rx="7" />
          <path d="M26 12h12M26 56h12M12 27v14M52 27v14" />
          <circle cx="32" cy="34" r="7" />
        </svg>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={800}
      height={800}
      priority={priority}
      loading={priority ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      className={`object-contain ${className}`}
    />
  );
}
