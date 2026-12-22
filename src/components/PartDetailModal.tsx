"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Part } from "@/data/parts";
import { PartImage } from "./PartImage";

interface PartDetailModalProps {
  sku: string | null;
  onClose: () => void;
  onAddToCart: (part: Part) => void;
}

interface ReviewData {
  average_rating: number;
  count: number;
  items: Array<{ id: string; rating: number; comment: string; created_at: string }>;
}

export function PartDetailModal({
  sku,
  onClose,
  onAddToCart,
}: PartDetailModalProps) {
  const [part, setPart] = useState<Part | null>(null);
  const [reviews, setReviews] = useState<ReviewData | null>(null);
  const [loading, setLoading] = useState(Boolean(sku));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sku) return;

    let cancelled = false;

    Promise.all([
      fetch(`/api/parts/${encodeURIComponent(sku)}`).then((res) => {
        if (!res.ok) throw new Error("Failed to load part details");
        return res.json() as Promise<{ part: Part }>;
      }),
      fetch(`/api/listings/${encodeURIComponent(sku)}/reviews`)
        .then((res) => (res.ok ? (res.json() as Promise<ReviewData>) : null))
        .catch(() => null),
    ])
      .then(([data, revData]) => {
        if (!cancelled) {
          setPart(data.part);
          setReviews(revData);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPart(null);
          setError("Unable to retrieve OEM part specifications.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [sku]);

  if (!sku) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#022457]/75 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Part technical specifications"
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#011B43] text-white border-b border-slate-700">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#8270F5] text-[20px]">
              precision_manufacturing
            </span>
            <span className="font-label-caps text-xs uppercase tracking-wider">
              OEM Technical Specification • {sku}
            </span>
            {part && (
              <Link
                href={`/parts/${part.id}`}
                onClick={onClose}
                className="ml-2 text-[11px] text-blue-300 hover:text-white underline"
              >
                Full page
              </Link>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="p-6">
          {loading && (
            <div className="py-12 text-center text-slate-500 font-label-caps text-xs uppercase tracking-wider">
              Loading OEM data from /api/parts/{sku}...
            </div>
          )}

          {error && (
            <div className="py-10 text-center text-red-600 text-sm">{error}</div>
          )}

          {!loading && !error && part && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-5 bg-[#F7F8FC] border border-slate-200 rounded-xl p-4 flex items-center justify-center min-h-[180px]">
                <PartImage
                  src={part.image}
                  alt={part.name}
                  className="max-h-52 object-contain"
                  iconSizeClass="text-[64px]"
                />
              </div>

              <div className="md:col-span-7 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between font-label-caps text-[11px] text-slate-500 mb-1">
                    <span className="font-bold text-[#8270F5]">{part.brand}</span>
                    <span>OEM REF: {part.oemRef}</span>
                  </div>
                  <h3 className="font-headline-md text-xl font-bold text-[#022457] leading-snug">
                    {part.name}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {part.description}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {Object.entries(part.specs).map(([label, value]) => (
                      <div
                        key={label}
                        className="bg-[#F7F8FC] border border-slate-200 rounded-lg px-3 py-2"
                      >
                        <div className="font-label-caps text-[10px] uppercase text-slate-400">
                          {label}
                        </div>
                        <div className="text-xs font-semibold text-[#022457] mt-0.5">
                          {value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-headline-lg text-2xl font-bold text-[#022457]">
                        {part.currency === "USD" ? "$" : "€"}
                        {part.price.toFixed(2)}
                      </span>
                      {part.originalPrice !== undefined &&
                        part.originalPrice > part.price && (
                          <span className="text-sm text-slate-400 line-through">
                            €{part.originalPrice.toFixed(2)}
                          </span>
                        )}
                    </div>
                    <div className="font-label-caps text-[10px] text-emerald-600 font-medium">
                      In stock • {part.dispatchTime}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onAddToCart(part);
                      onClose();
                    }}
                    className="liquid-glass-btn-primary h-11 px-5 text-[#022457] hover:text-white font-label-caps text-xs uppercase tracking-wider flex items-center gap-2 font-semibold cursor-pointer"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="w-4 h-4 shrink-0"
                    >
                      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                      <path d="M3 6h18" />
                      <path d="M16 10a4 4 0 0 1-8 0" />
                    </svg>
                    Add to Cart
                  </button>
                </div>

                <div className="pt-3 border-t border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-label-caps uppercase text-slate-500 font-semibold">
                      Buyer Reviews
                    </span>
                    {reviews && reviews.count > 0 ? (
                      <span className="font-semibold text-[#8270F5]">
                        ★ {reviews.average_rating.toFixed(1)} ({reviews.count})
                      </span>
                    ) : (
                      <span className="text-slate-400">No reviews yet</span>
                    )}
                  </div>
                  {reviews && reviews.items.length > 0 && (
                    <div className="space-y-1.5 max-h-28 overflow-y-auto">
                      {reviews.items.slice(0, 3).map((r) => (
                        <div key={r.id} className="text-xs bg-[#F7F8FC] border border-slate-200 rounded p-2">
                          <span className="font-semibold text-[#8270F5]">{"★".repeat(r.rating)}</span>{" "}
                          <span className="text-slate-700">{r.comment}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
