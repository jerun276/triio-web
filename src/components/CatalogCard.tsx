"use client";

import Link from "next/link";
import { useState } from "react";
import type { Part } from "@/data/parts";
import { formatPrice } from "@/lib/format";
import { PartImage } from "./PartImage";

interface CatalogCardProps {
  part: Part;
  viewMode: "grid" | "list";
  isWishlisted: boolean;
  vehicleFitLabel?: string | null;
  onToggleWishlist: (id: string) => void;
  onQuickView: (id: string) => void;
  onAddToCart: (part: Part) => void;
}

const BADGE_MAP: Record<string, { label: string; cls: string }> = {
  new: {
    label: "New Arrival",
    cls: "bg-sky-50 text-sky-700 border-sky-200",
  },
  refurbished: {
    label: "Verified Seller",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  used: {
    label: "Used",
    cls: "bg-amber-50 text-amber-700 border-amber-200",
  },
};

export function CatalogCard({
  part,
  viewMode,
  isWishlisted,
  vehicleFitLabel,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
}: CatalogCardProps) {
  const [copied, setCopied] = useState(false);
  const badge = part.condition
    ? BADGE_MAP[part.condition] ?? {
        label: "Verified Seller",
        cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
      }
    : {
        label: "Verified Seller",
        cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };

  const isList = viewMode === "list";

  function handleCopyOem(e: React.MouseEvent) {
    e.stopPropagation();
    const val = part.oemRef !== "N/A" ? part.oemRef : part.sku;
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <article
      className={`group bg-white rounded-2xl border border-slate-200/90 hover:border-[#8270F5]/60 shadow-[0_2px_12px_rgba(2,36,87,0.04)] hover:shadow-[0_12px_30px_rgba(91,61,245,0.12)] transition-all duration-200 overflow-hidden ${
        isList ? "flex flex-col sm:flex-row items-stretch" : "flex flex-col"
      }`}
    >
      {/* Product Image Area */}
      <div
        className={`relative bg-[#F8FAFC] flex items-center justify-center p-3 sm:p-4 overflow-hidden ${
          isList ? "w-full sm:w-56 h-44 sm:h-auto shrink-0" : "w-full h-36 sm:h-48"
        }`}
      >
        <button
          type="button"
          onClick={() => onQuickView(part.id)}
          className="w-full h-full flex items-center justify-center cursor-pointer"
        >
          <PartImage
            src={part.image}
            alt={part.name}
            className="max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
            iconSizeClass="text-[48px]"
          />
        </button>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => onToggleWishlist(part.id)}
          aria-label="Toggle wishlist"
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
            isWishlisted
              ? "bg-rose-50 border-rose-200 text-rose-500"
              : "bg-white/90 border-slate-200 text-slate-500 hover:text-rose-500"
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            favorite
          </span>
        </button>

        {/* Status Badge Pill */}
        {vehicleFitLabel ? (
          <span className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-1.25rem)] inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-emerald-50 text-emerald-700 border-emerald-200 truncate">
            <span className="material-symbols-outlined text-[13px] shrink-0">
              check_circle
            </span>
            <span className="truncate">Fits {vehicleFitLabel}</span>
          </span>
        ) : (
          <span
            className={`absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.cls}`}
          >
            <span className="material-symbols-outlined text-[13px]">
              verified
            </span>
            {badge.label}
          </span>
        )}
      </div>

      {/* Content Area */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <button
              type="button"
              onClick={() => onQuickView(part.id)}
              className="text-left cursor-pointer"
            >
              <h3 className="text-sm sm:text-[15px] font-bold text-[#0F172A] group-hover:text-[#5B3DF5] transition-colors line-clamp-2 leading-snug">
                {part.name}
              </h3>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="truncate">{part.category || "Auto Parts"}</span>
            {part.oemRef && part.oemRef !== "N/A" && (
              <button
                type="button"
                onClick={handleCopyOem}
                className="text-[11px] font-mono text-slate-500 hover:text-[#5B3DF5] cursor-pointer"
                title="Copy OEM number"
              >
                • {copied ? "Copied!" : part.oemRef}
              </button>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-base sm:text-lg font-extrabold text-[#5B3DF5] tabular-nums">
              {formatPrice(part.price, part.currency)}
            </span>
            <Link
              href={`/parts/${part.id}`}
              className="text-[11px] font-semibold text-slate-400 hover:text-[#5B3DF5]"
            >
              Details →
            </Link>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
            <span className="inline-flex items-center gap-1">
              <span className="text-amber-400">★</span>
              <span className="font-semibold text-slate-700">
                {(part.rating ?? 4.8).toFixed(1)}
              </span>
              <span>({part.reviewsCount ?? 24})</span>
            </span>
            <span className="inline-flex items-center gap-0.5 text-slate-500">
              <span className="material-symbols-outlined text-[13px]">
                location_on
              </span>
              Europe
            </span>
          </div>
        </div>

        {/* Bottom Actions Row */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onAddToCart(part)}
            aria-label="Quick add to cart"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-[#5B3DF5]/30 bg-[#F5F3FF] hover:bg-[#EDE9FE] text-[#5B3DF5] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">
              add_shopping_cart
            </span>
          </button>
          <button
            type="button"
            onClick={() => onAddToCart(part)}
            className="flex-1 h-9 sm:h-10 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-white text-xs sm:text-sm font-semibold shadow-[0_4px_14px_rgba(91,61,245,0.3)] transition-all cursor-pointer"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </article>
  );
}
