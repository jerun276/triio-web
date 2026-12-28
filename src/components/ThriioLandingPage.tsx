"use client";

import Link from "next/link";
import ThriioPitchHero from "@/sections/create-slides-that-win/App.jsx";
import "@/sections/create-slides-that-win/style.css";

function Icon({ name, className = "w-5 h-5" }: { name: string; className?: string }) {
  switch (name) {
    case "arrow":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      );
    case "car":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
          <circle cx="7" cy="17" r="2" />
          <path d="M9 17h6" />
          <circle cx="17" cy="17" r="2" />
        </svg>
      );
    case "store":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
          <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
          <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
          <path d="M2 7h20" />
        </svg>
      );
    case "inbox":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
          <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
        </svg>
      );
    case "verified":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "truck":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
          <path d="M15 18H9" />
          <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
          <circle cx="17" cy="18" r="2" />
          <circle cx="7" cy="18" r="2" />
        </svg>
      );
    case "cpu":
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect width="16" height="16" x="4" y="4" rx="2" />
          <rect width="6" height="6" x="9" y="9" rx="1" />
          <path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2" />
        </svg>
      );
    default:
      return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
  }
}

const PRODUCTS = [
  {
    badge: "FLAGSHIP MARKETPLACE",
    title: "Thriio Parts Marketplace",
    description:
      "Search genuine OEM and certified aftermarket components by Make/Model, license plate, VIN, or OEM part number with 24/48h European express delivery.",
    href: "/shop",
    cta: "Launch Marketplace",
    icon: "car",
    highlights: ["100% Certified OEM Catalog", "VIN & Plate Fitment", "Side-by-Side Comparison"],
  },
  {
    badge: "FOR WORKSHOPS & SUPPLIERS",
    title: "Thriio Seller & Workshop Cloud",
    description:
      "Publish inventory in minutes with AI photo analysis, automated OEM cross-referencing, instant DHL shipping labels, and transparent payout tracking.",
    href: "/seller",
    cta: "Open Seller Portal",
    icon: "store",
    highlights: ["AI Part Recognition", "1-Click Label Dispatch", "Automated Payouts"],
  },
  {
    badge: "FOR DRIVERS & FLEETS",
    title: "Thriio Buyer Hub & Sourcing",
    description:
      "Track shipments live, post custom OEM part requests to receive competing supplier offers, and resolve technical fitment questions with master mechanics.",
    href: "/account",
    cta: "Open Buyer Hub",
    icon: "inbox",
    highlights: ["Live Carrier Tracking", "Custom Part Sourcing", "Master-Tech Support"],
  },
];

const SERVICES = [
  {
    icon: "verified",
    title: "VIN & SIV Fitment Verification",
    description:
      "Every order is cross-checked against manufacturer chassis codes to eliminate wrong-part returns and workshop downtime.",
  },
  {
    icon: "truck",
    title: "24/48h European Express Logistics",
    description:
      "Direct fulfillment from certified European OEM hubs with live DHL Express tracking and prepaid 30-day hassle-free returns.",
  },
  {
    icon: "cpu",
    title: "AI Catalog & Part Intelligence",
    description:
      "Automated photo-to-OEM extraction and fitment matching help independent dismantlers and distributors digitize stock fast.",
  },
  {
    icon: "groups",
    title: "Garage & Commercial Fleet Programs",
    description:
      "Volume maintenance bundles, dedicated account managers, and priority dispatch tailored for high-throughput repair centers.",
  },
];

const METRICS = [
  { value: "100%", label: "Traceable OEM & Tier-1 Parts" },
  { value: "24/48h", label: "Express Dispatch Across Europe" },
  { value: "4.8/5", label: "Verified Driver & Garage Rating" },
  { value: "14,500+", label: "Certified Orders Fulfilled" },
];

export function ThriioLandingPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#022457]">
      {/* Captured Pitch-Inspired Interactive Hero Adapted for Thriio */}
      <div className="create-slides-that-win-root">
        <ThriioPitchHero />
      </div>

      {/* PRODUCTS SUITE */}
      <section
        id="products"
        className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop py-20"
      >
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center px-2.5 py-1 rounded bg-[#F0EDFF] border border-[#8270F5]/30 text-[#6954D9] font-label-caps text-[11px] uppercase tracking-widest font-semibold mb-3">
            THRIIO ECOSYSTEM
          </div>
          <h2 className="font-headline-lg text-3xl sm:text-4xl font-bold text-[#022457] tracking-tight">
            Built for Every Side of the Automotive Supply Chain
          </h2>
          <p className="text-slate-600 mt-3 text-base leading-relaxed">
            Whether you are sourcing a single genuine brake rotor, managing a
            multi-bay workshop, or distributing OEM inventory across Europe,
            Thriio brings every workflow into one platform.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PRODUCTS.map((product) => (
            <div
              key={product.title}
              className="bg-white border border-slate-200 rounded-2xl p-7 shadow-sm hover:-translate-y-1.5 hover:shadow-lg hover:border-[#11B7A3]/60 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-[#022457] text-[#11B7A3] flex items-center justify-center shrink-0">
                    <Icon name={product.icon} className="w-6 h-6" />
                  </div>
                  <span className="font-label-caps text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#F0EDFF] text-[#6954D9] font-semibold whitespace-nowrap">
                    {product.badge}
                  </span>
                </div>

                <h3 className="font-headline-md text-xl font-bold text-[#022457]">
                  {product.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  {product.description}
                </p>

                <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4">
                  {product.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 font-label-caps text-xs text-[#022457]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#11B7A3] shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6">
                <Link
                  href={product.href}
                  className="w-full h-11 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase tracking-wider font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>{product.cta}</span>
                  <Icon name="arrow" className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES & CAPABILITIES */}
      <section
        id="services"
        className="w-full bg-white border-y border-slate-200 py-20"
      >
        <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="font-label-caps text-[11px] uppercase tracking-widest text-[#11B7A3] font-bold">
              SERVICES &amp; INFRASTRUCTURE
            </span>
            <h2 className="font-headline-lg text-3xl sm:text-4xl font-bold text-[#022457] tracking-tight mt-2">
              Precision Engineering Meets Modern Logistics
            </h2>
            <p className="text-slate-600 mt-3 text-base">
              Everything required to identify, verify, ship, and support genuine
              automotive parts at scale.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICES.map((service) => (
              <div
                key={service.title}
                className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 space-y-3"
              >
                <div className="w-11 h-11 rounded-lg bg-[#11B7A3] text-white flex items-center justify-center shrink-0">
                  <Icon name={service.icon} className="w-5 h-5" />
                </div>
                <h3 className="font-headline-sm text-base font-bold text-[#022457]">
                  {service.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT THRIIO + METRICS + CTA */}
      <section
        id="about"
        className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop py-20"
      >
        <div className="bg-[#011B43] text-white rounded-3xl p-8 sm:p-14 border border-slate-700/80 shadow-xl">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#062B66] border border-slate-700 text-[#11B7A3] font-label-caps text-[11px] uppercase tracking-wider font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#11B7A3]" />
                About Thriio
              </div>
              <h2 className="font-headline-lg text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Raising the Standard for European Automotive Commerce
              </h2>
              <p className="text-slate-300 leading-relaxed text-base max-w-2xl">
                Thriio was founded to remove the guesswork from automotive
                sourcing. By combining verified OEM supplier networks, AI-powered
                fitment verification, and next-day European fulfillment, we keep
                vehicles moving with zero compromise on safety or authenticity.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/shop"
                  className="h-12 px-7 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>Explore Thriio Parts</span>
                  <Icon name="arrow" className="w-4 h-4 shrink-0" />
                </Link>
                <Link
                  href="/orders"
                  className="h-12 px-6 rounded-full bg-[#062B66] hover:bg-[#0B357A] border border-slate-700 text-white font-label-caps text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  Track Orders
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              {METRICS.map((m) => (
                <div
                  key={m.label}
                  className="rounded-2xl bg-[#022457] border border-slate-700/80 p-5"
                >
                  <div className="font-headline-lg text-2xl sm:text-3xl font-bold text-[#11B7A3]">
                    {m.value}
                  </div>
                  <div className="text-xs text-slate-300 mt-1 leading-snug">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SIMPLE CORPORATE FOOTER */}
      <footer className="bg-[#011B43] text-slate-300 border-t border-slate-800 py-10">
        <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/triio-logo-dark.svg"
              alt="Thriio"
              className="h-7 w-auto object-contain"
            />
            <span className="font-label-caps text-xs text-slate-400">
              © 2026 Thriio Automotive Platform. All rights reserved.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 font-label-caps text-xs uppercase tracking-wider">
            <Link href="/shop" className="hover:text-[#11B7A3] transition-colors">
              Marketplace
            </Link>
            <Link href="/seller" className="hover:text-[#11B7A3] transition-colors">
              Seller Portal
            </Link>
            <Link href="/orders" className="hover:text-[#11B7A3] transition-colors">
              Orders
            </Link>
            <Link href="/account" className="hover:text-[#11B7A3] transition-colors">
              Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
