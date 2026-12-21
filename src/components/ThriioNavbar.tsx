"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  getSavedLang,
  saveLang,
  subscribeSavedLang,
  UI_TEXT,
  type Lang,
} from "@/lib/i18n";
import {
  getSavedVehicle,
  saveVehicle,
  subscribeSavedVehicle,
  type SavedVehicle,
} from "@/lib/vehicle";
import type { AuthUser } from "./AuthModal";

interface ThriioNavbarProps {
  user: AuthUser | null;
  cartCount: number;
  lang: "EN" | "FR";
  onToggleLang: (next: "EN" | "FR") => void;
  onOpenAuth: (mode?: "login" | "register") => void;
  onOpenCart: () => void;
  onLogout: () => void;
}

const NAV_ITEMS = [
  { href: "/", label: "Home", match: (p: string) => p === "/" },
  {
    href: "/categories",
    label: "Categories",
    match: (p: string) =>
      p.startsWith("/categories") ||
      p.startsWith("/browse") ||
      p.startsWith("/search") ||
      p.startsWith("/parts"),
  },
  {
    href: "/vehicle-parts",
    label: "Vehicle Parts",
    match: (p: string) => p.startsWith("/vehicle-parts"),
  },
  {
    href: "/orders",
    label: "For Buyers",
    match: (p: string) => p.startsWith("/orders") || p.startsWith("/account"),
  },
  {
    href: "/become-a-seller",
    label: "For Sellers",
    match: (p: string) =>
      p.startsWith("/seller") || p.startsWith("/become-a-seller"),
  },
  {
    href: "/about",
    label: "About Us",
    match: (p: string) => p.startsWith("/about"),
  },
  {
    href: "/contact",
    label: "Contact",
    match: (p: string) => p.startsWith("/contact"),
  },
];

export function ThriioNavbar({
  user,
  cartCount,
  lang,
  onToggleLang,
  onOpenAuth,
  onOpenCart,
  onLogout,
}: ThriioNavbarProps) {
  const pathname = usePathname() || "/";
  const [activeLang, setActiveLang] = useState<Lang>(lang);
  const t = UI_TEXT[activeLang];

  useEffect(() => {
    queueMicrotask(() => setActiveLang(getSavedLang()));
    return subscribeSavedLang((next) => {
      setActiveLang(next);
      onToggleLang(next);
    });
  }, [onToggleLang]);

  const navLabels: Record<string, string> = {
    "/": t.navHome,
    "/categories": t.navCategories,
    "/vehicle-parts": t.navVehicleParts,
    "/orders": t.navBuyers,
    "/become-a-seller": t.navSellers,
    "/about": t.navAbout,
    "/contact": t.navContact,
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [savedVehicle, setSavedVehicle] = useState<SavedVehicle | null>(null);

  useEffect(() => {
    queueMicrotask(() => setSavedVehicle(getSavedVehicle()));
    return subscribeSavedVehicle((v) => setSavedVehicle(v));
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 w-full bg-[#080D24]/95 backdrop-blur-md border-b border-white/10 text-white">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
        {/* Left: Thriio Logo */}
        <Link href="/" className="flex items-center shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/triio-logo-dark.svg"
            alt="Thriio"
            className="h-8 sm:h-9 w-auto object-contain"
          />
        </Link>

        {/* Center: Primary Navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8270F5] ${
                  active
                    ? "bg-[#5B3DF5] text-white shadow-[0_4px_16px_rgba(91,61,245,0.45)]"
                    : "text-slate-200 hover:text-white hover:bg-white/10"
                }`}
              >
                {navLabels[item.href] ?? item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Saved Vehicle, Language, Cart, Auth */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {savedVehicle && (
            <div className="hidden xl:inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs font-medium max-w-[190px]">
              <span className="material-symbols-outlined text-[15px] text-emerald-400 shrink-0">
                directions_car
              </span>
              <Link
                href={`/search?make=${encodeURIComponent(savedVehicle.makeId)}${savedVehicle.modelId ? `&model=${encodeURIComponent(savedVehicle.modelId)}` : ""}${savedVehicle.year ? `&year=${encodeURIComponent(savedVehicle.year)}` : ""}`}
                className="truncate hover:text-white"
                title={`View parts for ${savedVehicle.label}`}
              >
                {savedVehicle.label}
              </Link>
              <button
                type="button"
                onClick={() => saveVehicle(null)}
                aria-label="Clear saved vehicle"
                className="text-emerald-300/80 hover:text-white cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-[14px]">
                  close
                </span>
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              const next: Lang = activeLang === "EN" ? "FR" : "EN";
              saveLang(next);
              setActiveLang(next);
              onToggleLang(next);
            }}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Switch language"
          >
            <span className="material-symbols-outlined text-[16px]">
              language
            </span>
            <span>{activeLang}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Open cart"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[19px]">
              shopping_cart
            </span>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#11B7A3] text-[#080D24] text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/account"
                className="px-3 py-1.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 text-xs font-medium text-slate-100"
              >
                Account
              </Link>
              <button
                type="button"
                onClick={onLogout}
                title={`Signed in as ${user.email}`}
                className="px-3 py-1.5 rounded-full bg-[#5B3DF5] hover:bg-[#4F35E0] text-xs font-semibold text-white cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenAuth("login")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  person
                </span>
                <span>Login</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth("register")}
                className="px-5 py-1.5 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-sm font-semibold text-white shadow-[0_4px_18px_rgba(91,61,245,0.4)] transition-all cursor-pointer"
              >
                Register
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/15 bg-white/5 text-white cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]">
              {mobileMenuOpen ? "close" : "menu"}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#080D24] px-4 py-4 space-y-2">
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-4 py-2 rounded-xl text-sm font-medium ${
                  active
                    ? "bg-[#5B3DF5] text-white"
                    : "text-slate-200 hover:bg-white/10"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2">
            {user ? (
              <>
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 text-center py-2 rounded-xl border border-white/15 text-sm text-white"
                >
                  Account
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                  className="flex-1 py-2 rounded-xl bg-[#5B3DF5] text-sm font-semibold text-white cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth("login");
                  }}
                  className="flex-1 py-2 rounded-xl border border-white/15 text-sm text-white cursor-pointer"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth("register");
                  }}
                  className="flex-1 py-2 rounded-xl bg-[#5B3DF5] text-sm font-semibold text-white cursor-pointer"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
