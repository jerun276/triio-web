"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Part } from "@/data/parts";
import type { BackendCategory, BackendMake, BackendModel } from "@/lib/backend";
import {
  getSavedLang,
  subscribeSavedLang,
  UI_TEXT,
  type Lang,
} from "@/lib/i18n";
import {
  formatVehicleLabel,
  getSavedVehicle,
  saveVehicle,
} from "@/lib/vehicle";
import { AuthModal, type AuthUser } from "./AuthModal";
import { CartDrawer, type CartItem } from "./CartDrawer";
import { CatalogCard } from "./CatalogCard";
import { ThriioNavbar } from "./ThriioNavbar";
import { Toast, type ToastState } from "./Toast";

const PartDetailModal = dynamic(
  () => import("./PartDetailModal").then((m) => m.PartDetailModal),
  { ssr: false }
);

interface HomeClientProps {
  categories: BackendCategory[];
  makes: BackendMake[];
  featuredParts: Part[];
}

const DEFAULT_CATEGORIES = [
  { id: "", name_en: "Engine Parts", name_fr: "Moteur", icon: "settings", color: "text-indigo-600 bg-indigo-50" },
  { id: "", name_en: "Brake Parts", name_fr: "Freinage", icon: "disc_full", color: "text-rose-600 bg-rose-50" },
  { id: "", name_en: "Battery", name_fr: "Batterie", icon: "battery_charging_full", color: "text-amber-600 bg-amber-50" },
  { id: "", name_en: "Filters", name_fr: "Filtres", icon: "filter_alt", color: "text-orange-600 bg-orange-50" },
  { id: "", name_en: "Lighting", name_fr: "Éclairage", icon: "highlight", color: "text-sky-600 bg-sky-50" },
  { id: "", name_en: "Suspension", name_fr: "Suspension", icon: "tune", color: "text-violet-600 bg-violet-50" },
  { id: "", name_en: "Body Parts", name_fr: "Carrosserie", icon: "directions_car", color: "text-slate-700 bg-slate-100" },
  { id: "", name_en: "Accessories", name_fr: "Accessoires", icon: "build", color: "text-teal-600 bg-teal-50" },
];

const CATEGORY_ICONS = [
  { icon: "settings", color: "text-indigo-600 bg-indigo-50" },
  { icon: "disc_full", color: "text-rose-600 bg-rose-50" },
  { icon: "battery_charging_full", color: "text-amber-600 bg-amber-50" },
  { icon: "filter_alt", color: "text-orange-600 bg-orange-50" },
  { icon: "highlight", color: "text-sky-600 bg-sky-50" },
  { icon: "tune", color: "text-violet-600 bg-violet-50" },
  { icon: "directions_car", color: "text-slate-700 bg-slate-100" },
  { icon: "build", color: "text-teal-600 bg-teal-50" },
];

export function HomeClient({
  categories,
  makes,
  featuredParts,
}: HomeClientProps) {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("EN");
  const t = UI_TEXT[lang];

  useEffect(() => {
    queueMicrotask(() => setLang(getSavedLang()));
    return subscribeSavedLang(setLang);
  }, []);
  const [searchTab, setSearchTab] = useState<"vehicle" | "vin">("vehicle");
  const [query, setQuery] = useState("");
  const [makeId, setMakeId] = useState("");
  const [models, setModels] = useState<BackendModel[]>([]);
  const [modelId, setModelId] = useState("");
  const [year, setYear] = useState("");
  const [vinInput, setVinInput] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupMsg, setLookupMsg] = useState<string | null>(null);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartTotalCents, setCartTotalCents] = useState(0);
  const [cartCurrency, setCartCurrency] = useState("EUR");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [quickViewSku, setQuickViewSku] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);

  const showToast = useCallback((next: ToastState) => {
    setToast(next);
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const loadCart = useCallback(async () => {
    try {
      const res = await fetch("/api/cart");
      if (!res.ok) return;
      const data = await res.json();
      setCartItems(Array.isArray(data.items) ? data.items : []);
      setCartTotalCents(typeof data.total_cents === "number" ? data.total_cents : 0);
      if (data.currency) setCartCurrency(data.currency);
    } catch {
      // ignore offline
    }
  }, []);

  useEffect(() => {
    const saved = getSavedVehicle();
    if (saved) {
      queueMicrotask(() => {
        setMakeId(saved.makeId);
        if (saved.modelId) setModelId(saved.modelId);
        if (saved.year) setYear(saved.year);
      });
      fetch(`/api/catalogue/models?makeId=${encodeURIComponent(saved.makeId)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (Array.isArray(data?.models)) setModels(data.models);
        })
        .catch(() => {});
    }

    try {
      const raw = window.localStorage.getItem("triio_wishlist");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) queueMicrotask(() => setWishlist(parsed));
      }
    } catch {
      // ignore
    }

    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
          void loadCart();
        }
      })
      .catch(() => {});
  }, [loadCart]);

  async function handleMakeChange(nextMakeId: string) {
    setMakeId(nextMakeId);
    setModelId("");
    setModels([]);
    if (!nextMakeId) return;
    try {
      const res = await fetch(
        `/api/catalogue/models?makeId=${encodeURIComponent(nextMakeId)}`
      );
      if (res.ok) {
        const data = await res.json();
        setModels(Array.isArray(data.models) ? data.models : []);
      }
    } catch {
      // ignore offline
    }
  }

  function handleHeroSearch(e: React.FormEvent) {
    e.preventDefault();
    if (makeId) {
      const makeObj = makes.find((m) => m.id === makeId);
      const modelObj = models.find((m) => m.id === modelId);
      if (makeObj) {
        saveVehicle({
          makeId,
          makeName: makeObj.name,
          modelId: modelId || undefined,
          modelName: modelObj?.name,
          year: year || undefined,
          label: formatVehicleLabel({
            makeName: makeObj.name,
            modelName: modelObj?.name,
            year: year || undefined,
          }),
        });
      }
    }
    const sp = new URLSearchParams();
    if (query.trim()) sp.set("q", query.trim());
    if (makeId) sp.set("make", makeId);
    if (modelId) sp.set("model", modelId);
    if (year) sp.set("year", year);
    router.push(`/search${sp.toString() ? `?${sp.toString()}` : ""}`);
  }

  async function handleVinLookup(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = vinInput.trim();
    if (!cleaned) return;
    setLookupLoading(true);
    setLookupMsg(null);
    try {
      const isVin = cleaned.length >= 11;
      const param = isVin
        ? `vin=${encodeURIComponent(cleaned)}`
        : `plate=${encodeURIComponent(cleaned)}`;
      const res = await fetch(`/api/catalogue/lookup?${param}`);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.make_id) {
        saveVehicle({
          makeId: data.make_id,
          makeName: data.make_name || "Vehicle",
          modelId: data.model_id || undefined,
          modelName: data.model_name || undefined,
          year: data.year ? String(data.year) : undefined,
          label: formatVehicleLabel({
            makeName: data.make_name || "Vehicle",
            modelName: data.model_name,
            year: data.year ? String(data.year) : undefined,
          }),
        });
        const sp = new URLSearchParams();
        sp.set("make", data.make_id);
        if (data.model_id) sp.set("model", data.model_id);
        if (data.year) sp.set("year", String(data.year));
        router.push(`/search?${sp.toString()}`);
      } else {
        setLookupMsg(
          "No exact match found for that plate/VIN. Try selecting Make, Model & Year."
        );
      }
    } catch {
      setLookupMsg("Vehicle lookup service is currently unavailable.");
    } finally {
      setLookupLoading(false);
    }
  }

  async function handleRemoveCartItem(listingId: string) {
    const res = await fetch(`/api/cart?listingId=${encodeURIComponent(listingId)}`, {
      method: "DELETE",
    });
    if (res.ok) await loadCart();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    setCartItems([]);
    setCartTotalCents(0);
  }

  function handleToggleWishlist(id: string) {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem("triio_wishlist", JSON.stringify(next));
      } catch {
        // ignore
      }
      if (user) {
        fetch(`/api/wishlist/${encodeURIComponent(id)}`, {
          method: exists ? "DELETE" : "PUT",
        }).catch(() => {});
      }
      return next;
    });
  }

  async function handleAddToCart(part: Part) {
    if (!user) {
      setAuthMode("login");
      setAuthOpen(true);
      return;
    }
    try {
      const res = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId: part.id }),
      });
      if (res.ok) {
        await loadCart();
        showToast({
          message: `Added "${part.name}" to your cart.`,
          type: "success",
          actionLabel: "View Cart",
          onAction: () => setCartOpen(true),
        });
      } else {
        const data = await res.json().catch(() => ({}));
        showToast({
          message: data.error || "Could not add item to cart.",
          type: "error",
        });
      }
    } catch {
      showToast({
        message: "Network error while adding to cart.",
        type: "error",
      });
    }
  }

  async function handleNewsletterSubmit(e: React.FormEvent) {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email) return;
    setNewsletterSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setNewsletterEmail("");
        showToast({
          message: "Subscribed! You'll receive deals and new part alerts.",
          type: "success",
        });
      } else {
        showToast({
          message: "Could not subscribe right now. Please try again.",
          type: "error",
        });
      }
    } catch {
      showToast({
        message: "Network error while subscribing.",
        type: "error",
      });
    } finally {
      setNewsletterSubmitting(false);
    }
  }

  const displayCategories =
    categories.length > 0
      ? categories.slice(0, 8).map((c, idx) => ({
          id: c.id,
          name_en: c.name_en,
          name_fr: c.name_fr,
          ...CATEGORY_ICONS[idx % CATEGORY_ICONS.length],
        }))
      : DEFAULT_CATEGORIES;

  return (
    <div className="min-h-screen bg-[#F7F8FC] text-[#0F172A] flex flex-col">
      <ThriioNavbar
        user={user}
        cartCount={cartItems.length}
        lang={lang}
        onToggleLang={setLang}
        onOpenAuth={(mode = "login") => {
          setAuthMode(mode);
          setAuthOpen(true);
        }}
        onOpenCart={() => setCartOpen(true)}
        onLogout={() => void handleLogout()}
      />

      {/* Hero Section (Screen 3) */}
      <section className="relative bg-[#080D24] text-white overflow-hidden">
        {/* Background car visual blended on right */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "url('/hero-car.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "right center",
            opacity: 0.62,
          }}
        />
        {/* Left-to-right dark navy vignette + subtle purple/teal glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#080D24] via-[#080D24]/88 to-[#080D24]/30"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[10%] w-96 h-96 rounded-full bg-[#5B3DF5]/25 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 right-[24%] w-72 h-72 rounded-full bg-[#11B7A3]/20 blur-[90px]"
        />

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 pt-14 sm:pt-20 pb-10 sm:pb-12">
          <div className="max-w-2xl space-y-5">
            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight leading-[1.08]">
              <span className="block text-white">{t.heroLine1}</span>
              <span className="block bg-gradient-to-r from-[#8B7BFF] via-[#5B8DEF] to-[#11B7A3] bg-clip-text text-transparent">
                {t.heroLine2}
              </span>
            </h1>
            <p className="text-base sm:text-lg text-slate-200 max-w-xl leading-relaxed">
              {t.heroSubtitle}
            </p>

            {/* Hero 2-Row Search Card with Vehicle / Plate-VIN Toggle */}
            <div className="mt-6 max-w-[680px] space-y-2.5">
              <div className="inline-flex items-center rounded-full bg-white/10 border border-white/15 p-1 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => {
                    setSearchTab("vehicle");
                    setLookupMsg(null);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    searchTab === "vehicle"
                      ? "bg-[#5B3DF5] text-white shadow"
                      : "text-slate-200 hover:text-white"
                  }`}
                >
                  By Vehicle
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSearchTab("vin");
                    setLookupMsg(null);
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    searchTab === "vin"
                      ? "bg-[#5B3DF5] text-white shadow"
                      : "text-slate-200 hover:text-white"
                  }`}
                >
                  By Plate / VIN
                </button>
              </div>

              {searchTab === "vehicle" ? (
                <form
                  onSubmit={handleHeroSearch}
                  className="bg-white rounded-2xl p-3 sm:p-4 shadow-[0_18px_48px_rgba(0,0,0,0.4)] space-y-3"
                >
                  {/* Row 1: Search Input */}
                  <div className="flex items-center gap-2.5 h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 focus-within:border-[#5B3DF5] focus-within:bg-white transition-all">
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search parts, brands, or part numbers..."
                      className="w-full h-full text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
                    />
                    <span className="material-symbols-outlined text-[#5B3DF5] text-[20px] shrink-0">
                      search
                    </span>
                  </div>

                  {/* Row 2: Make, Model, Year */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value={makeId}
                      onChange={(e) => void handleMakeChange(e.target.value)}
                      aria-label="Select Make"
                      className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:border-[#5B3DF5] focus:bg-white cursor-pointer"
                    >
                      <option value="">Select Make</option>
                      {makes.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={modelId}
                      onChange={(e) => setModelId(e.target.value)}
                      disabled={!makeId}
                      aria-label="Model"
                      className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 disabled:opacity-50 focus:outline-none focus:border-[#5B3DF5] focus:bg-white cursor-pointer"
                    >
                      <option value="">Model</option>
                      {models.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      aria-label="Year"
                      className="h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-medium text-slate-700 focus:outline-none focus:border-[#5B3DF5] focus:bg-white cursor-pointer"
                    >
                      <option value="">Year</option>
                      {Array.from({ length: 30 }, (_, i) => String(2026 - i)).map(
                        (y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  {/* Row 3: Right-aligned FIND PARTS button */}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="h-10 px-7 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-white text-xs sm:text-sm font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 shadow-[0_6px_20px_rgba(91,61,245,0.4)] transition-all cursor-pointer"
                    >
                      <span>Find Parts</span>
                      <span className="material-symbols-outlined text-[18px]">
                        arrow_forward
                      </span>
                    </button>
                  </div>
                </form>
              ) : (
                <form
                  onSubmit={(e) => void handleVinLookup(e)}
                  className="bg-white rounded-2xl p-3 sm:p-4 shadow-[0_18px_48px_rgba(0,0,0,0.4)] space-y-3"
                >
                  <div className="flex items-center gap-2.5 h-11 px-4 rounded-xl bg-slate-50 border border-slate-200 focus-within:border-[#5B3DF5] focus-within:bg-white transition-all">
                    <span className="material-symbols-outlined text-[#5B3DF5] text-[20px] shrink-0">
                      badge
                    </span>
                    <input
                      type="text"
                      value={vinInput}
                      onChange={(e) => setVinInput(e.target.value.toUpperCase())}
                      placeholder="Enter license plate or 17-character VIN..."
                      className="w-full h-full text-sm font-mono text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent uppercase"
                    />
                  </div>
                  {lookupMsg && (
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      {lookupMsg}
                    </p>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={lookupLoading}
                      className="h-10 px-7 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 disabled:opacity-60 text-white text-xs sm:text-sm font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 shadow-[0_6px_20px_rgba(91,61,245,0.4)] transition-all cursor-pointer"
                    >
                      <span>{lookupLoading ? "Checking..." : "Lookup Vehicle"}</span>
                      <span className="material-symbols-outlined text-[18px]">
                        arrow_forward
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          {/* Bottom 4-Column Trust Strip */}
          <div className="mt-12 pt-6 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: "verified_user", title: "Trusted Marketplace", sub: "Buy & Sell with Confidence" },
              { icon: "bolt", title: "Fast & Easy", sub: "Quick Transactions" },
              { icon: "public", title: "Wide Coverage", sub: "Across the Region" },
              { icon: "support_agent", title: "24/7 Support", sub: "Always Here for You" },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px] text-white">
                    {item.icon}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-bold text-white leading-tight">
                    {item.title}
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Sections */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12 space-y-10">
        {/* Shop by Category */}
        <section>
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#0F172A]">
              {t.shopByCategory}{" "}
              <span className="text-[#5B3DF5]">{t.categoryWord}</span>
            </h2>
            <Link
              href="/categories"
              className="text-sm font-semibold text-[#5B3DF5] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>{t.viewAllCategories}</span>
              <span className="material-symbols-outlined text-[18px]">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
            {displayCategories.map((cat) => (
              <Link
                key={`${cat.id}-${cat.name_en}`}
                href={cat.id ? `/browse?category=${encodeURIComponent(cat.id)}` : "/browse"}
                className="group bg-white rounded-2xl border border-slate-200/80 hover:border-[#5B3DF5]/50 shadow-[0_2px_10px_rgba(2,36,87,0.04)] hover:shadow-[0_10px_24px_rgba(91,61,245,0.12)] p-4 flex flex-col items-center text-center gap-3 transition-all"
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform ${cat.color}`}
                >
                  <span className="material-symbols-outlined text-[28px]">
                    {cat.icon}
                  </span>
                </div>
                <span className="text-xs sm:text-sm font-bold text-[#0F172A] group-hover:text-[#5B3DF5] leading-tight line-clamp-2">
                  {lang === "FR" ? cat.name_fr : cat.name_en}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Popular / Featured Auto Parts */}
        {featuredParts.length > 0 && (
          <section>
            <div className="flex items-center justify-between gap-4 mb-5">
              <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#0F172A]">
                {t.popularParts}{" "}
                <span className="text-[#5B3DF5]">{t.autoPartsWord}</span>
              </h2>
              <Link
                href="/browse"
                className="text-sm font-semibold text-[#5B3DF5] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>{t.browseAllParts}</span>
                <span className="material-symbols-outlined text-[18px]">
                  arrow_forward
                </span>
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {featuredParts.map((part) => (
                <CatalogCard
                  key={part.id}
                  part={part}
                  viewMode="grid"
                  isWishlisted={wishlist.includes(part.id)}
                  onToggleWishlist={handleToggleWishlist}
                  onQuickView={(sku) => setQuickViewSku(sku)}
                  onAddToCart={(p) => void handleAddToCart(p)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Stats Strip */}
        <section className="rounded-2xl bg-gradient-to-r from-[#EEF2FF] via-[#F3EFFE] to-[#E6F4F9] border border-indigo-100/80 px-6 sm:px-10 py-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 items-center">
          {[
            { icon: "groups", value: "10K+", label: "Happy Customers" },
            { icon: "storefront", value: "2K+", label: "Trusted Sellers" },
            { icon: "inventory_2", value: "50K+", label: "Auto Parts Listed" },
            { icon: "star", value: "4.8/5", label: "Customer Rating" },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#5B3DF5] shrink-0">
                <span className="material-symbols-outlined text-[24px]">
                  {s.icon}
                </span>
              </div>
              <div>
                <p className="text-xl font-extrabold text-[#0F172A] leading-tight">
                  {s.value}
                </p>
                <p className="text-xs text-slate-600">{s.label}</p>
              </div>
            </div>
          ))}

          <div className="col-span-2 md:col-span-1 flex items-center gap-3 lg:border-l lg:border-indigo-200/70 lg:pl-6">
            <div className="w-11 h-11 rounded-xl bg-[#5B3DF5]/10 flex items-center justify-center text-[#5B3DF5] shrink-0">
              <span className="material-symbols-outlined text-[24px]">
                travel_explore
              </span>
            </div>
            <div>
              <p className="text-sm font-bold text-[#0F172A] leading-tight">
                Available
              </p>
              <p className="text-sm font-bold text-[#5B3DF5] leading-tight">
                Worldwide
              </p>
            </div>
          </div>
        </section>

        {/* Why Choose Thriio + Get the App */}
        <section
          id="why-thriio"
          className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch"
        >
          <div className="xl:col-span-3 flex flex-col justify-center space-y-2.5 pr-2">
            <h2 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#0F172A]">
              Why Choose <span className="text-[#5B3DF5]">Thriio?</span>
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              We&apos;re more than a marketplace — we&apos;re a community for
              automotive enthusiasts, buyers and sellers.
            </p>
          </div>

          <div className="xl:col-span-5 grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-4 gap-3">
            {[
              { icon: "rocket_launch", title: "Smart Search", desc: "Find the right parts faster.", color: "text-indigo-600 bg-indigo-50" },
              { icon: "verified_user", title: "Secure Trade", desc: "Buy and sell safely.", color: "text-teal-600 bg-teal-50" },
              { icon: "public", title: "Global Reach", desc: "Connect across countries.", color: "text-violet-600 bg-violet-50" },
              { icon: "headset_mic", title: "Reliable Support", desc: "We're here to help.", color: "text-blue-600 bg-blue-50" },
            ].map((f) => (
              <div
                key={f.title}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col items-center text-center gap-2 shadow-[0_2px_10px_rgba(2,36,87,0.03)]"
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${f.color}`}
                >
                  <span className="material-symbols-outlined text-[24px]">
                    {f.icon}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#0F172A] leading-snug">
                  {f.title}
                </h3>
                <p className="text-xs text-slate-500 leading-snug">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Get the Thriio App Banner */}
          <div className="xl:col-span-4 relative rounded-2xl bg-[#080D24] text-white p-6 overflow-hidden flex items-center justify-between gap-4 shadow-[0_14px_36px_rgba(8,13,36,0.22)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full bg-[#5B3DF5]/40 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 left-10 w-36 h-36 rounded-full bg-[#11B7A3]/30 blur-3xl"
            />
            <div className="relative space-y-3">
              <div>
                <h3 className="text-lg sm:text-xl font-extrabold tracking-tight">
                  Get the Thriio App
                </h3>
                <p className="text-xs text-slate-300 mt-0.5">
                  Buy. Sell. Drive Forward.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/download-app"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-semibold transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    phone_iphone
                  </span>
                  App Store
                </Link>
                <Link
                  href="/download-app"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-semibold transition-colors"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    android
                  </span>
                  Google Play
                </Link>
              </div>
            </div>
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[46px] text-[#080D24]">
                qr_code_2
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Newsletter Strip + Unified Footer */}
      <footer
        id="footer"
        className="bg-[#080D24] text-slate-300 border-t border-white/10"
      >
        <div className="border-b border-white/10">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-base sm:text-lg font-extrabold text-white">
                Get OEM deals &amp; restock alerts
              </h3>
              <p className="text-xs text-slate-400">
                Join our newsletter for verified part discounts and new arrivals.
              </p>
            </div>
            <form
              onSubmit={(e) => void handleNewsletterSubmit(e)}
              className="flex flex-col sm:flex-row gap-2 w-full md:w-auto md:min-w-[400px]"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 h-10 px-4 rounded-full bg-white/10 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#8270F5]"
              />
              <button
                type="submit"
                disabled={newsletterSubmitting}
                className="h-10 px-6 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer shrink-0"
              >
                {newsletterSubmitting ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
          </div>
        </div>
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/triio-logo-dark.svg"
              alt="Thriio"
              className="h-7 w-auto object-contain"
            />
            <span className="text-slate-400">
              © 2026 Thriio Parts Marketplace
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-slate-300">
            <Link href="/about" className="hover:text-white">
              About Us
            </Link>
            <Link href="/contact" className="hover:text-white">
              Contact
            </Link>
            <Link href="/faq" className="hover:text-white">
              FAQ
            </Link>
            <Link href="/download-app" className="hover:text-white">
              Download App
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/cookie-preferences" className="hover:text-white">
              Cookies
            </Link>
          </div>
        </div>
      </footer>

      <AuthModal
        key={authOpen ? authMode : "closed"}
        open={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={(u) => {
          setUser(u);
          void loadCart();
        }}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        totalCents={cartTotalCents}
        currency={cartCurrency}
        isAuthenticated={Boolean(user)}
        onRequireAuth={() => {
          setCartOpen(false);
          setAuthMode("login");
          setAuthOpen(true);
        }}
        onRemoveItem={handleRemoveCartItem}
        onCheckoutSuccess={async () => {
          await loadCart();
        }}
      />

      {quickViewSku && (
        <PartDetailModal
          sku={quickViewSku}
          onClose={() => setQuickViewSku(null)}
          onAddToCart={(p) => void handleAddToCart(p)}
        />
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
