"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Part } from "@/data/parts";
import { PartImage } from "./PartImage";

interface PartCardProps {
  part: Part;
  viewMode: "grid" | "list";
  isWishlisted: boolean;
  isCompared: boolean;
  onToggleWishlist: (id: string) => void;
  onToggleCompare: (part: Part) => void;
  onQuickView: (id: string) => void;
  onAddToCart: (part: Part) => void;
}

const CONDITION_BADGE: Record<string, string> = {
  new: "bg-emerald-50 text-emerald-700 border-emerald-200",
  refurbished: "bg-blue-50 text-blue-700 border-blue-200",
  used: "bg-amber-50 text-amber-700 border-amber-200",
};

export function PartCard({
  part,
  viewMode,
  isWishlisted,
  isCompared,
  onToggleWishlist,
  onToggleCompare,
  onQuickView,
  onAddToCart,
}: PartCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const [copied, setCopied] = useState(false);

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(hover: none)").matches
    ) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = ((y / rect.height) - 0.5) * -7;
    const ry = ((x / rect.width) - 0.5) * 7;
    setTilt({
      rx,
      ry,
      gx: (x / rect.width) * 100,
      gy: (y / rect.height) * 100,
      active: true,
    });
  }

  function handleMouseLeave() {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  }

  function handleCopyOem(e: React.MouseEvent) {
    e.stopPropagation();
    const text = part.oemRef !== "N/A" ? part.oemRef : part.sku;
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  const condClass = part.condition
    ? CONDITION_BADGE[part.condition] ?? "bg-slate-100 text-slate-700 border-slate-200"
    : null;

  const showBrand =
    part.brand &&
    part.brand.toLowerCase() !== (part.condition ?? "").toLowerCase();

  const isList = viewMode === "list";

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        tilt.active
          ? {
              transform: `perspective(800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: "transform 0.16s ease-out, box-shadow 0.2s ease",
            }
          : { transition: "box-shadow 0.2s ease" }
      }
      className={`bg-white border border-slate-200 rounded-xl p-2.5 sm:p-space-md shadow-sm hover:shadow-lg relative group overflow-hidden ${
        isList
          ? "flex flex-col sm:flex-row gap-space-md items-stretch"
          : "flex flex-col justify-between"
      }`}
    >
      {/* Cursor-following spotlight glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200 z-0"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(260px circle at ${tilt.gx}% ${tilt.gy}%, rgba(130, 112, 245, 0.14), transparent 65%)`,
        }}
      />

      {part.discountPercent !== undefined && (
        <div className="absolute top-3 left-3 z-20 bg-[#8270F5] text-white font-label-caps text-[10px] font-bold px-2 py-0.5 rounded uppercase">
          -{part.discountPercent}%
        </div>
      )}

      {!isList && (
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleCompare(part)}
            className={`h-8 px-2 rounded-full text-[10px] font-label-caps uppercase font-semibold border transition-colors cursor-pointer ${
              isCompared
                ? "bg-[#8270F5] text-white border-[#8270F5]"
                : "bg-white/90 text-slate-600 border-slate-200 hover:border-[#8270F5] hover:text-[#8270F5]"
            }`}
            title="Compare part"
          >
            {isCompared ? "Compared" : "Compare"}
          </button>
          <button
            type="button"
            onClick={() => onToggleWishlist(part.id)}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              isWishlisted
                ? "bg-blue-50 text-[#8270F5]"
                : "bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-[#8270F5]"
            }`}
            title="Add to wishlist"
          >
            <span className="material-symbols-outlined text-[18px]">favorite</span>
          </button>
        </div>
      )}

      {/* Image + Hover Quick-Action Bar */}
      <div
        className={`relative z-10 bg-[#F8FAFC] rounded-lg flex items-center justify-center overflow-hidden p-2 sm:p-3 border border-slate-100 ${
          isList ? "w-full sm:w-52 h-40 sm:h-44 shrink-0" : "w-full h-28 sm:h-44 mb-2 sm:mb-space-sm"
        }`}
      >
        <button
          type="button"
          onClick={() => onQuickView(part.id)}
          className="w-full h-full flex items-center justify-center cursor-pointer"
        >
          <PartImage
            alt={part.name}
            className="max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
            src={part.image}
            iconSizeClass="text-[48px]"
          />
        </button>

        <div className="absolute inset-x-2 bottom-2 flex gap-1.5 p-1.5 rounded-lg bg-slate-900/75 backdrop-blur-md border border-white/20 translate-y-12 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200">
          <button
            type="button"
            onClick={() => onQuickView(part.id)}
            className="flex-1 py-1 rounded text-[11px] font-label-caps uppercase font-semibold text-white bg-white/15 hover:bg-white/25 cursor-pointer"
          >
            Quick View
          </button>
          <Link
            href={`/parts/${part.id}`}
            className="flex-1 py-1 rounded text-[11px] font-label-caps uppercase font-semibold text-center text-white bg-[#8270F5]/90 hover:bg-[#8270F5]"
          >
            Full Page
          </Link>
        </div>
      </div>

      <div className="relative z-10 space-y-space-xs flex-1 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-slate-500 font-label-caps text-[11px] mb-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {showBrand && (
                <span className="font-bold text-[#022457]">{part.brand}</span>
              )}
              {condClass && part.condition && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${condClass}`}
                >
                  {part.condition}
                </span>
              )}
              <button
                type="button"
                onClick={handleCopyOem}
                title="Click to copy OEM number"
                className="px-2 py-0.5 rounded border border-slate-200 hover:border-[#8270F5] text-slate-600 hover:text-[#8270F5] transition-colors cursor-pointer"
              >
                {copied ? "Copied!" : `OEM: ${part.oemRef}`}
              </button>
            </div>
            {isList && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onToggleCompare(part)}
                  className={`h-7 px-2.5 rounded-full text-[10px] font-label-caps uppercase font-semibold border transition-colors cursor-pointer ${
                    isCompared
                      ? "bg-[#8270F5] text-white border-[#8270F5]"
                      : "bg-white text-slate-600 border-slate-200 hover:border-[#8270F5] hover:text-[#8270F5]"
                  }`}
                  title="Compare part"
                >
                  {isCompared ? "Compared" : "Compare"}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleWishlist(part.id)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    isWishlisted
                      ? "bg-blue-50 text-[#8270F5]"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-[#8270F5]"
                  }`}
                  title="Add to wishlist"
                >
                  <span className="material-symbols-outlined text-[16px]">favorite</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onQuickView(part.id)}
            className="text-left cursor-pointer"
          >
            <h4 className="font-headline-sm text-xs sm:text-base font-bold text-[#022457] hover:text-[#8270F5] transition-colors line-clamp-2 leading-snug">
              {part.name}
            </h4>
          </button>

          {part.rating !== undefined && (
            <div className="flex items-center gap-1.5 mt-1 text-slate-500 font-label-caps text-[11px]">
              <div className="flex text-[#8270F5]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="material-symbols-outlined text-[14px]">
                    star
                  </span>
                ))}
              </div>
              <span>
                {part.rating.toFixed(1)} ({part.reviewsCount ?? 0} reviews)
              </span>
            </div>
          )}
        </div>

        <div className={isList ? "pt-space-sm flex flex-wrap items-center justify-between gap-3" : "pt-2 sm:pt-space-md"}>
          <div>
            <div className="flex items-baseline gap-2 mb-1 sm:mb-space-xs">
              <span className="font-headline-lg text-lg sm:text-2xl font-bold text-[#022457]">
                {part.currency === "USD" ? "$" : "€"}
                {part.price.toFixed(2)}
              </span>
              {part.originalPrice !== undefined && (
                <span className="text-xs sm:text-sm text-slate-400 line-through">
                  €{part.originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 text-[10px] sm:text-[11px] font-label-caps text-emerald-500 mb-2 sm:mb-space-sm font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="truncate">In stock • {part.dispatchTime}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(part)}
            className={`liquid-glass-btn-primary h-9 sm:h-10 text-[#022457] hover:text-white font-label-caps text-[10px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 sm:gap-2 font-semibold cursor-pointer ${
              isList ? "px-5" : "w-full"
            }`}
          >
            <span className="material-symbols-outlined text-[17px]">
              add_shopping_cart
            </span>
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
}
