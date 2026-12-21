"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteShell } from "./SiteShell";

const SECTIONS = [
  { id: "overview", label: "Overview", icon: "description" },
  { id: "account", label: "Account & Eligibility", icon: "handshake" },
  { id: "buying", label: "Buying & Selling", icon: "shopping_cart" },
  { id: "orders", label: "Orders & Payments", icon: "credit_card" },
  { id: "delivery", label: "Delivery & Returns", icon: "local_shipping" },
  { id: "prohibited", label: "Prohibited Activities", icon: "shield" },
  { id: "liability", label: "Liability & Disclaimers", icon: "gavel" },
  { id: "changes", label: "Changes to Terms", icon: "update" },
];

export function TermsClient() {
  const [activeId, setActiveId] = useState("overview");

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
            <span className="text-white font-semibold">Terms &amp; Conditions</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-lg">
            The terms and rules for using the Thriio platform.
          </p>
        </div>
      </section>

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-9 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sticky Sidebar */}
          <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/90 p-4 space-y-1 sticky top-20">
            <h2 className="text-base font-extrabold text-[#0F172A] px-3 py-2">
              In This Page
            </h2>
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={() => setActiveId(s.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
                  activeId === s.id
                    ? "bg-[#5B3DF5] text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {s.icon}
                </span>
                {s.label}
              </a>
            ))}
          </aside>

          {/* Right Content */}
          <div className="lg:col-span-9 space-y-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F1F0FF] text-[#5B3DF5] text-xs font-semibold">
              <span className="material-symbols-outlined text-[15px]">
                event
              </span>
              Last Updated: 02 Dec 2026
            </span>

            <section id="overview" className="scroll-mt-24 space-y-2">
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                1. Overview
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                These Terms &amp; Conditions govern your use of Thriio,
                including our website, mobile app, and all related services. By
                creating an account, buying, selling, or otherwise using Thriio,
                you agree to these Terms.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                2. Key Terms at a Glance
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    id: "account",
                    icon: "person",
                    title: "Account & Eligibility",
                    desc: "You must provide accurate information and be at least 18 years old to use Thriio.",
                  },
                  {
                    id: "buying",
                    icon: "shopping_cart",
                    title: "Buying & Selling",
                    desc: "Use the platform to buy genuine parts or list and sell automotive parts following our guidelines.",
                  },
                  {
                    id: "orders",
                    icon: "credit_card",
                    title: "Orders & Payments",
                    desc: "Place orders, make secure payments, and keep your transaction details accurate and up to date.",
                  },
                  {
                    id: "delivery",
                    icon: "local_shipping",
                    title: "Delivery & Returns",
                    desc: "Delivery timelines, return, and refund rules follow the seller's policy and Thriio's guidelines.",
                  },
                  {
                    id: "prohibited",
                    icon: "verified_user",
                    title: "Prohibited Activities",
                    desc: "No fake listings, fraudulent activity, misuse of accounts, or actions that harm users.",
                  },
                  {
                    id: "liability",
                    icon: "balance",
                    title: "Liability & Disclaimers",
                    desc: "Thriio acts as a marketplace connecting buyers and sellers with buyer protection workflows.",
                  },
                ].map((item) => (
                  <div
                    key={item.id}
                    id={item.id}
                    className="scroll-mt-24 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#F1F0FF] text-[#5B3DF5] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px]">
                        {item.icon}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section
              id="changes"
              className="scroll-mt-24 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-1.5"
            >
              <h2 className="text-base font-extrabold text-[#0F172A]">
                3. Changes to These Terms
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                We may update these Terms from time to time. The latest version
                will always be available on this page. Continued use of Thriio
                after changes means you accept the updated Terms.
              </p>
            </section>
          </div>
        </div>

        {/* Bottom CTA */}
        <section className="rounded-2xl bg-[#080D24] text-white px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-base sm:text-lg font-extrabold">
            By using Thriio, you agree to these{" "}
            <span className="text-[#8B7BFF]">Terms &amp; Conditions.</span>
          </p>
          <Link
            href="/privacy"
            className="h-10 px-5 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]">
              open_in_new
            </span>
            Read our Privacy Policy
          </Link>
        </section>
      </main>
    </SiteShell>
  );
}
