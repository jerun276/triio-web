"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PRO_URL, RENTALS_URL } from "./links";

type Item = { label: string; text: string; href: string };

const MENUS: { label: string; items: Item[] }[] = [
  {
    label: "Products",
    items: [
      { label: "Parts marketplace", text: "Buy car parts online", href: "/shop" },
      { label: "Car rentals", text: "Book a vehicle", href: "#rentals" },
      { label: "Workshop portal", text: "Bid on repair jobs", href: PRO_URL },
      { label: "Your orders", text: "Track a parts delivery", href: "/orders" },
    ],
  },
  {
    label: "Services",
    items: [
      { label: "Find a car part", text: "By vehicle, plate or OEM number", href: "#services" },
      { label: "Get repair quotes", text: "Compare verified garages", href: "#repairs" },
      { label: "Rent a car", text: "Search, verify and drive", href: "#rentals" },
      { label: "Common questions", text: "Parts, repairs and rentals", href: "#faq" },
    ],
  },
];

const LINKS = [
  { label: "About Thriio", href: "#about" },
  { label: "Marketplace", href: "/shop" },
];

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const navLink = `rounded-full px-4 py-2 text-[15px] font-medium text-white transition-colors hover:bg-white/10 ${focusRing}`;

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const ref = useRef<HTMLElement>(null);

  const close = () => {
    setMenu(null);
    setMobile(false);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) close();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  return (
    <header
      ref={ref}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled || mobile
          ? "border-white/10 bg-[#1f0f52]/95 shadow-lg shadow-black/20 backdrop-blur-md"
          : "border-transparent"
      }`}
    >
      <nav aria-label="Main" className="mx-auto flex h-[72px] max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-7">
        <Link href="/" onClick={close} className={`shrink-0 rounded ${focusRing}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/triio-logo-dark.svg" alt="Thriio home" className="h-8 w-auto" />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {MENUS.map((group) => {
            const open = menu === group.label;
            return (
              <li
                key={group.label}
                className="relative"
                onPointerEnter={(e) => e.pointerType === "mouse" && setMenu(group.label)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setMenu(null)}
                onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(null)}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`menu-${group.label}`}
                  // A mouse user has already opened the menu by hovering, so a click keeps it open
                  onClick={(e) => setMenu(open && e.detail === 0 ? null : group.label)}
                  className={`${navLink} flex cursor-pointer items-center gap-1.5 ${open ? "bg-white/10" : ""}`}
                >
                  {group.label}
                  <svg aria-hidden="true" viewBox="0 0 20 20" className={`h-4 w-4 transition-transform duration-200 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m5 7.5 5 5 5-5" />
                  </svg>
                </button>

                {/* pt-3 bridges the gap so the menu stays open while the pointer moves to it */}
                <div
                  id={`menu-${group.label}`}
                  className={`absolute left-1/2 top-full w-[300px] -translate-x-1/2 pt-3 transition-[opacity,translate,visibility] duration-200 ${
                    open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
                  }`}
                >
                  <ul className="rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">
                    {group.items.map((item) => (
                      <li key={item.label}>
                        <Link href={item.href} onClick={close} className={`block rounded-xl px-4 py-3 transition-colors hover:bg-[#F0EDFF] ${focusRing}`}>
                          <span className="block text-sm font-semibold text-[#022457]">{item.label}</span>
                          <span className="mt-0.5 block text-xs text-slate-500">{item.text}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
          {LINKS.map((link) => (
            <li key={link.label}>
              <Link href={link.href} className={`${navLink} block`}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href={RENTALS_URL || "#rentals"} className={`rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-[#1f0f52] transition-colors hover:bg-[#F0EDFF] ${focusRing}`}>
            Rent a Car
          </Link>
          <Link href="/shop" className={`rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-[#062b2a] transition-colors hover:bg-[#2FD3BF] ${focusRing}`}>
            Shop Parts
          </Link>
        </div>

        <button
          type="button"
          className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white lg:hidden ${focusRing}`}
          aria-label={mobile ? "Close menu" : "Open menu"}
          aria-expanded={mobile}
          aria-controls="mobile-menu"
          onClick={() => setMobile(!mobile)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d={mobile ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} />
          </svg>
        </button>
      </nav>

      {mobile && (
        <div id="mobile-menu" className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-white/10 px-5 pb-8 pt-2 lg:hidden">
          {MENUS.map((group) => (
            <div key={group.label} className="border-b border-white/10 py-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#6ee7d8]">{group.label}</p>
              <ul className="mt-2">
                {group.items.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} onClick={close} className="block py-2.5 text-base font-medium text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <a href="#about" onClick={close} className="block py-4 text-base font-medium text-white">
            About Thriio
          </a>
          <Link href="/shop" className="block rounded-full bg-accent py-3 text-center text-sm font-semibold text-[#062b2a]">
            Shop Parts
          </Link>
        </div>
      )}
    </header>
  );
}
