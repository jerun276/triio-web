"use client";

import { useEffect, useState } from "react";
import type { Part } from "@/data/parts";

interface PartDetailModalProps {
  sku: string | null;
  onClose: () => void;
  onAddToCart: (part: Part) => void;
}

export function PartDetailModal({
  sku,
  onClose,
  onAddToCart,
}: PartDetailModalProps) {
  const [part, setPart] = useState<Part | null>(null);
  const [loading, setLoading] = useState(Boolean(sku));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sku) return;

    let cancelled = false;

    fetch(`/api/parts/${encodeURIComponent(sku)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load part details");
        return res.json();
      })
      .then((data: { part: Part }) => {
        if (!cancelled) {
          setPart(data.part);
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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F172A]/75 backdrop-blur-sm p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Part technical specifications"
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#1E293B] text-white border-b border-slate-700">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#2563EB] text-[20px]">
              precision_manufacturing
            </span>
            <span className="font-label-caps text-xs uppercase tracking-wider">
              OEM Technical Specification • {sku}
            </span>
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
              <div className="md:col-span-5 bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={part.image}
                  alt={part.name}
                  className="max-h-52 object-contain"
                />
              </div>

              <div className="md:col-span-7 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between font-label-caps text-[11px] text-slate-500 mb-1">
                    <span className="font-bold text-[#2563EB]">{part.brand}</span>
                    <span>OEM REF: {part.oemRef}</span>
                  </div>
                  <h3 className="font-headline-md text-xl font-bold text-[#0F172A] leading-snug">
                    {part.name}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {part.description}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    {Object.entries(part.specs).map(([label, value]) => (
                      <div
                        key={label}
                        className="bg-[#F8FAFC] border border-slate-200 rounded-lg px-3 py-2"
                      >
                        <div className="font-label-caps text-[10px] uppercase text-slate-400">
                          {label}
                        </div>
                        <div className="text-xs font-semibold text-[#0F172A] mt-0.5">
                          {value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-4">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="font-headline-lg text-2xl font-bold text-[#0F172A]">
                        €{part.price.toFixed(2)}
                      </span>
                      <span className="text-sm text-slate-400 line-through">
                        €{part.originalPrice.toFixed(2)}
                      </span>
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
                    className="h-11 px-5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-label-caps text-xs uppercase tracking-wider rounded-lg flex items-center gap-2 font-semibold shadow-sm transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      add_shopping_cart
                    </span>
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
