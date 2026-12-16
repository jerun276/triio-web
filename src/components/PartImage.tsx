"use client";

import { useState } from "react";

interface PartImageProps {
  src: string;
  alt: string;
  className?: string;
  iconSizeClass?: string;
}

export function PartImage({
  src,
  alt,
  className = "max-h-full object-contain",
  iconSizeClass = "text-[44px]",
}: PartImageProps) {
  const [showFallback, setShowFallback] = useState(!src || src === "/globe.svg");

  if (showFallback) {
    return (
      <span
        className={`material-symbols-outlined ${iconSizeClass} text-slate-400`}
        aria-label={alt}
      >
        precision_manufacturing
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      onError={() => setShowFallback(true)}
      onLoad={(e) => {
        // Treat 1x1 / 2x2 placeholder PNGs from dev seed as missing so cards don't look blank.
        if (
          e.currentTarget.naturalWidth <= 2 &&
          e.currentTarget.naturalHeight <= 2
        ) {
          setShowFallback(true);
        }
      }}
    />
  );
}
