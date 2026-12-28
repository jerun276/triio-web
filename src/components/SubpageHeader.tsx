"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface SubpageHeaderProps {
  active: "parts" | "orders" | "account" | "seller";
  rightLabel?: string;
}

const NAV_ITEMS = [
  { id: "home", href: "/", label: "Thriio", icon: "auto_awesome" },
  { id: "storefront", href: "/shop", label: "Marketplace", icon: "directions_car" },
  { id: "orders", href: "/orders", label: "Orders", icon: "receipt_long" },
  { id: "account", href: "/account", label: "Account", icon: "inbox" },
  { id: "seller", href: "/seller", label: "Seller", icon: "storefront" },
] as const;

export function SubpageHeader({ active, rightLabel }: SubpageHeaderProps) {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("triio_theme");
      const isDark = saved === "dark";
      document.documentElement.classList.toggle("dark", isDark);
      queueMicrotask(() => setDarkMode(isDark));
    } catch {
      // ignore storage errors
    }
  }, []);

  function toggleTheme() {
    setDarkMode((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle("dark", next);
      try {
        window.localStorage.setItem("triio_theme", next ? "dark" : "light");
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }

  return (
    <header className="sticky top-0 z-40 bg-[#011B43] text-white border-b border-slate-700/80 shadow-md">
      <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/triio-logo-dark.svg"
            alt="Thriio Parts"
            className="h-8 w-auto object-contain"
          />
        </Link>

        <nav className="hidden md:flex items-center justify-center gap-6 h-full">
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === active;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={`h-full flex items-center gap-1.5 font-label-caps text-xs uppercase tracking-wider transition-colors border-b-2 ${
                  isActive
                    ? "border-[#8270F5] text-white font-bold"
                    : "border-transparent text-slate-300 hover:text-white hover:border-[#8270F5]"
                }`}
              >
                <span className="material-symbols-outlined text-[16px] text-[#11B7A3]">
                  {item.icon}
                </span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {rightLabel && (
            <span className="hidden sm:inline font-label-caps text-[11px] text-slate-300 px-2.5 py-1 rounded-lg bg-[#022457] border border-slate-700">
              {rightLabel}
            </span>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            className="flex items-center gap-1.5 h-9 px-3 rounded-full bg-[#022457] border border-slate-700 text-slate-200 hover:text-white hover:border-[#11B7A3] transition-colors cursor-pointer font-label-caps text-[11px]"
          >
            <span className="material-symbols-outlined text-[15px] text-[#11B7A3]">
              {darkMode ? "light_mode" : "dark_mode"}
            </span>
            <span className="hidden sm:inline">{darkMode ? "Light" : "Dark"}</span>
          </button>
          <Link
            href="/"
            className="md:hidden h-9 px-3 rounded-full bg-[#11B7A3] text-white font-label-caps text-[11px] uppercase flex items-center gap-1 font-semibold"
          >
            <span className="material-symbols-outlined text-[15px]">arrow_back</span>
            Shop
          </Link>
        </div>
      </div>
    </header>
  );
}
