"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SiteShell } from "./SiteShell";

const FAQS = [
  {
    q: "What is Thriio?",
    a: "Thriio is an online marketplace for automotive parts. It helps buyers find genuine parts and connect with trusted sellers and garages easily.",
  },
  {
    q: "How can I buy parts on Thriio?",
    a: "Search by part name, OEM number, or vehicle make/model, add compatible items to your cart, and complete checkout securely with tracked delivery.",
  },
  {
    q: "Is it safe to make payments on Thriio?",
    a: "Yes. All checkout transactions are processed securely with buyer protection and verified seller payouts.",
  },
  {
    q: "Can I return a part if it doesn't fit?",
    a: "Unused parts in their original packaging can be returned within the seller's return window (typically 7–30 days). Check the product page for exact policy details.",
  },
  {
    q: "How do I become a seller or garage partner?",
    a: "Visit the Become a Seller page, submit your garage details, and complete verification to start listing automotive parts to thousands of active buyers.",
  },
  {
    q: "Which areas do you cover?",
    a: "We support delivery across all major regions and partner garages across the network, with standard and express shipping options.",
  },
  {
    q: "How can I get help if I face an issue?",
    a: "Open a support ticket from your Orders page, email support@thriio.lk, or reach us on WhatsApp during working hours.",
  },
];

export function FaqClient() {
  const [search, setSearch] = useState("");
  const [openIdx, setOpenIdx] = useState<number>(0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return FAQS;
    return FAQS.filter(
      (f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <SiteShell>
      {/* Banner */}
      <section className="relative bg-[#080D24] text-white py-9 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-[58%] opacity-90"
          style={{
            backgroundImage: "url('/banner-headlight.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "right center",
            maskImage:
              "linear-gradient(to left, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "linear-gradient(to left, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%)",
          }}
        />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-2">
          <nav className="flex items-center gap-1.5 text-xs text-slate-300">
            <Link href="/" className="hover:text-white inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px]">home</span>
              Home
            </Link>
            <span>›</span>
            <span className="text-white font-semibold">FAQ</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Frequently Asked{" "}
            <span className="text-[#8B7BFF]">Questions</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-lg">
            Find quick answers to common questions about Thriio.
          </p>
        </div>
      </section>

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-9 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Accordion */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-2 bg-white rounded-full p-1.5 border border-slate-200 shadow-sm">
              <div className="flex-1 flex items-center gap-2 pl-4">
                <span className="material-symbols-outlined text-slate-400 text-[20px]">
                  search
                </span>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search for a question..."
                  className="w-full h-9 text-sm focus:outline-none bg-transparent"
                />
              </div>
              <button
                type="button"
                className="h-9 px-6 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Search
              </button>
            </div>

            <div className="space-y-3">
              {filtered.map((item, idx) => {
                const isOpen = openIdx === idx;
                return (
                  <div
                    key={item.q}
                    className={`bg-white rounded-2xl border transition-all overflow-hidden ${
                      isOpen
                        ? "border-[#5B3DF5]/50 shadow-[0_6px_20px_rgba(91,61,245,0.08)]"
                        : "border-slate-200/90"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                            isOpen
                              ? "bg-[#5B3DF5] text-white"
                              : "bg-[#080D24] text-white"
                          }`}
                        >
                          Q
                        </span>
                        <span className="text-sm sm:text-base font-bold text-[#0F172A]">
                          {item.q}
                        </span>
                      </div>
                      <span className="material-symbols-outlined text-slate-400">
                        {isOpen ? "expand_less" : "expand_more"}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 pt-1 flex items-start gap-3">
                        <span className="w-7 h-7 rounded-full bg-[#F1F0FF] text-[#5B3DF5] flex items-center justify-center text-xs font-extrabold shrink-0">
                          A
                        </span>
                        <p className="text-sm text-slate-600 leading-relaxed pt-0.5">
                          {item.a}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
                  No matching questions found.
                </div>
              )}
            </div>
          </div>

          {/* Right Need More Help */}
          <aside className="lg:col-span-4 bg-gradient-to-b from-[#F5F3FF] to-white rounded-3xl border border-indigo-100 p-6 sm:p-7 space-y-5 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#5B3DF5]">
              <span className="material-symbols-outlined text-[36px]">
                headset_mic
              </span>
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                Need More Help?
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Our support team is here to assist you.
              </p>
            </div>
            <a
              href="https://wa.me/94771234567"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md"
            >
              <span className="material-symbols-outlined text-[18px]">chat</span>
              Chat on WhatsApp
            </a>
            <div className="pt-3 border-t border-indigo-100 space-y-2 text-xs text-slate-700">
              <p className="font-bold">+94 77 123 4567</p>
              <p className="text-slate-500">Mon – Sat, 9:00 AM – 6:00 PM</p>
              <p className="font-semibold text-[#5B3DF5]">support@thriio.lk</p>
            </div>
          </aside>
        </div>

        {/* Bottom CTA Banner */}
        <section className="rounded-2xl bg-[#080D24] text-white px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="material-symbols-outlined text-[#8270F5] text-[36px]">
              handshake
            </span>
            <p className="text-lg sm:text-xl font-extrabold">
              Thriio – Right Parts.{" "}
              <span className="text-[#8B7BFF]">Smarter Connections.</span>
            </p>
          </div>
          <Link
            href="/browse"
            className="h-11 px-6 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            Explore Our Marketplace →
          </Link>
        </section>
      </main>
    </SiteShell>
  );
}
