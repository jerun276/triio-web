"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  BRAND_MARQUES,
  HERO_IMAGE,
  OEM_PARTS,
  SYSTEM_CATEGORIES,
  TRUST_PILLARS,
  VERIFIED_REVIEWS,
  type Part,
  type SystemGroup,
} from "@/data/parts";
import type {
  BackendCategory,
  BackendMake,
  BackendModel,
} from "@/lib/backend";
import type { AuthUser } from "./AuthModal";
import type { CartItem } from "./CartDrawer";
import { PartCard } from "./PartCard";

const AuthModal = dynamic(() => import("./AuthModal").then((m) => m.AuthModal), { ssr: false });
const CartDrawer = dynamic(() => import("./CartDrawer").then((m) => m.CartDrawer), { ssr: false });
const PartDetailModal = dynamic(() => import("./PartDetailModal").then((m) => m.PartDetailModal), { ssr: false });

interface AutoPartsStorefrontProps {
  initialParts: Part[];
  initialMakes?: BackendMake[];
  initialCategories?: BackendCategory[];
  backendConnected?: boolean;
}

const SYSTEM_TABS: SystemGroup[] = [
  "All Systems",
  "Chassis",
  "Powertrain",
  "Electrical",
];

const UI_COPY = {
  EN: {
    delivery: "Fast Express Delivery across Europe • 24/48h",
    certified: "100% Certified OEM Parts",
    returns: "30-Day Hassle-Free Returns",
    searchPlaceholder: "Search by OEM reference or vehicle registration / VIN...",
    orders: "Orders",
    account: "Account",
    seller: "Seller",
    signIn: "Sign In",
    navHome: "Home",
    navParts: "Car Parts",
    catalogueTitle: "Official Parts & Systems",
    exploreParts: "Explore parts",
  },
  FR: {
    delivery: "Livraison Express en Europe • 24/48h",
    certified: "100% Pièces OEM Certifiées",
    returns: "Retours gratuits sous 30 jours",
    searchPlaceholder: "Rechercher par référence OEM ou immatriculation / VIN...",
    orders: "Commandes",
    account: "Compte",
    seller: "Vendeur",
    signIn: "Connexion",
    navHome: "Accueil",
    navParts: "Pièces Auto",
    catalogueTitle: "Pièces & Systèmes Officiels",
    exploreParts: "Voir les pièces",
  },
} as const;

const CATEGORY_ICON_RULES: Array<[RegExp, string]> = [
  [/brake|braking/, "tire_repair"],
  [/engine|timing/, "engineering"],
  [/suspension/, "car_repair"],
  [/filter|filtration/, "filter_alt"],
  [/light/, "lightbulb"],
  [/electric/, "bolt"],
];

function getCategoryIcon(slug: string): string {
  const normalized = slug.toLowerCase();
  const match = CATEGORY_ICON_RULES.find(([pattern]) => pattern.test(normalized));
  return match ? match[1] : "precision_manufacturing";
}

export function AutoPartsStorefront({
  initialParts,
  initialMakes = [],
  initialCategories = [],
  backendConnected = true,
}: AutoPartsStorefrontProps) {
  const [lang, setLang] = useState<"EN" | "FR">("EN");
  const [darkMode, setDarkMode] = useState(false);
  const [vehicleTab, setVehicleTab] = useState<"car" | "vin">("car");
  const [makes] = useState<BackendMake[]>(initialMakes);
  const [models, setModels] = useState<BackendModel[]>([]);
  const [categories] = useState<BackendCategory[]>(initialCategories);
  const [selectedMake, setSelectedMake] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedEngine, setSelectedEngine] = useState("");
  const [plateInput, setPlateInput] = useState("");
  const [oemInput, setOemInput] = useState("");
  const [headerSearch, setHeaderSearch] = useState("");

  const [activeSystem, setActiveSystem] = useState<SystemGroup>("All Systems");
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [parts, setParts] = useState<Part[]>(initialParts);
  const [isSearching, setIsSearching] = useState(false);
  const [filterLabel, setFilterLabel] = useState("Certified OEM Manufacturers");

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartTotalCents, setCartTotalCents] = useState(0);
  const [cartCurrency, setCartCurrency] = useState("EUR");
  const [selectedSku, setSelectedSku] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc">("newest");
  const [compareParts, setCompareParts] = useState<Part[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const cartCount = cartItems.length;
  const cartTotal = cartTotalCents / 100;
  const ui = UI_COPY[lang];

  async function refreshCart() {
    try {
      const res = await fetch("/api/cart");
      if (res.ok) {
        const data: {
          items: CartItem[];
          total_cents: number;
          currency: string;
        } = await res.json();
        setCartItems(data.items);
        setCartTotalCents(data.total_cents);
        setCartCurrency(data.currency || "EUR");
      } else if (res.status === 401) {
        setCartItems([]);
        setCartTotalCents(0);
      }
    } catch {
      // ignore network error
    }
  }

  async function refreshWishlist() {
    try {
      const res = await fetch("/api/wishlist");
      if (res.ok) {
        const data: { items: Array<{ listing_id: string }> } = await res.json();
        const ids = data.items.map((i) => i.listing_id);
        setWishlist(ids);
        try {
          window.localStorage.setItem("triio_wishlist", JSON.stringify(ids));
        } catch {
          // ignore storage errors
        }
      }
    } catch {
      // ignore network error
    }
  }

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("triio_theme");
      if (saved === "dark") {
        document.documentElement.classList.add("dark");
        queueMicrotask(() => setDarkMode(true));
      }
      const rawWishlist = window.localStorage.getItem("triio_wishlist");
      if (rawWishlist) {
        const parsed = JSON.parse(rawWishlist) as string[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          queueMicrotask(() => setWishlist(parsed));
        }
      }
    } catch {
      // ignore storage errors
    }

    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: { user: AuthUser | null }) => {
        setUser(data.user);
        if (data.user) {
          void refreshCart();
          void refreshWishlist();
        }
      })
      .catch(() => { });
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

  function handleMakeChange(makeId: string) {
    setSelectedMake(makeId);
    setSelectedModel("");
    if (!makeId) {
      setModels([]);
      return;
    }
    fetch(`/api/catalogue/models?makeId=${encodeURIComponent(makeId)}`)
      .then((res) => (res.ok ? res.json() : { models: [] }))
      .then((data: { models: BackendModel[] }) => {
        setModels(data.models);
      })
      .catch(() => setModels([]));
  }

  const visibleCategories =
    categories.length > 0
      ? categories.map((c) => ({
        id: c.id,
        name: lang === "FR" ? c.name_fr : c.name_en,
        subtitle: c.slug,
        system: "Chassis" as const,
        image: SYSTEM_CATEGORIES[0]?.image ?? "/globe.svg",
      }))
      : activeSystem === "All Systems"
        ? SYSTEM_CATEGORIES
        : SYSTEM_CATEGORIES.filter((c) => c.system === activeSystem);

  async function queryPartsApi(params: {
    q?: string;
    category?: string;
    system?: string;
    make?: string;
    model?: string;
    year?: string;
    label: string;
  }) {
    setIsSearching(true);
    try {
      const sp = new URLSearchParams();
      if (params.q) sp.set("q", params.q);
      if (params.category) sp.set("category_id", params.category);
      if (params.make) sp.set("make_id", params.make);
      if (params.model) sp.set("model_id", params.model);
      if (params.year) sp.set("year", params.year);

      const res = await fetch(`/api/parts?${sp.toString()}`);
      if (res.ok) {
        const data: { parts: Part[] } = await res.json();
        setParts(data.parts);
        setFilterLabel(params.label);
      }
    } finally {
      setIsSearching(false);
    }
  }

  function handleVehicleSearch() {
    const makeObj = makes.find((m) => m.id === selectedMake);
    const label = makeObj
      ? `${makeObj.name.toUpperCase()}${selectedYear ? ` • ${selectedYear}` : ""} Compatible`
      : selectedYear
        ? `Year ${selectedYear} Compatible`
        : "Certified OEM Manufacturers";
    setActiveCategory("");
    void queryPartsApi({
      make: selectedMake || undefined,
      model: selectedModel || undefined,
      year: selectedYear || undefined,
      label,
    });
    document.getElementById("oem-catalogue")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  async function handleVinOemSearch() {
    const oem = oemInput.trim();
    const plate = plateInput.trim();
    if (!oem && plate) {
      try {
        const res = await fetch(`/api/catalogue/lookup?plate=${encodeURIComponent(plate)}`);
        if (res.ok) {
          const data: {
            found: boolean;
            make_id?: string;
            make_name?: string;
            model_id?: string;
            model_name?: string;
            year?: number;
          } = await res.json();
          if (data.found && data.make_id) {
            await queryPartsApi({
              make: data.make_id,
              model: data.model_id,
              year: data.year ? String(data.year) : undefined,
              label: `Plate ${plate.toUpperCase()}: ${data.make_name ?? ""} ${data.model_name ?? ""} (${data.year ?? ""})`,
            });
            document.getElementById("oem-catalogue")?.scrollIntoView({
              behavior: "smooth",
            });
            return;
          }
        }
      } catch {
        // Fall back to text search below.
      }
    }

    const query = oem || plate;
    void queryPartsApi({
      q: query,
      label: query ? `OEM / Plate: ${query.toUpperCase()}` : "Certified OEM Manufacturers",
    });
    document.getElementById("oem-catalogue")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  function handleHeaderSearch(e: FormEvent) {
    e.preventDefault();
    queryPartsApi({
      q: headerSearch.trim(),
      label: headerSearch.trim()
        ? `Search: "${headerSearch.trim()}"`
        : "Certified OEM Manufacturers",
    });
    document.getElementById("oem-catalogue")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  function handleSelectCategory(catId: string, catName: string) {
    setActiveCategory(catId);
    queryPartsApi({ category: catId, label: `Category: ${catName}` });
    document.getElementById("oem-catalogue")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  function handleSystemTab(tab: SystemGroup) {
    setActiveSystem(tab);
    setActiveCategory("");
    queryPartsApi({
      system: tab,
      label:
        tab === "All Systems"
          ? "Certified OEM Manufacturers"
          : `System: ${tab}`,
    });
  }

  async function handleAddToCart(part: Part) {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    const res = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: part.id }),
    });
    if (res.ok) {
      await refreshCart();
      setCartOpen(true);
    }
  }

  async function handleRemoveFromCart(listingId: string) {
    const res = await fetch(
      `/api/cart?listingId=${encodeURIComponent(listingId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      await refreshCart();
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setCartItems([]);
    setCartTotalCents(0);
  }

  function toggleWishlist(sku: string) {
    const isRemoving = wishlist.includes(sku);
    setWishlist((prev) => {
      const next = isRemoving
        ? prev.filter((item) => item !== sku)
        : [...prev, sku];
      try {
        window.localStorage.setItem("triio_wishlist", JSON.stringify(next));
      } catch {
        // Ignore storage quota errors.
      }
      return next;
    });
    if (user) {
      void fetch(`/api/wishlist/${encodeURIComponent(sku)}`, {
        method: isRemoving ? "DELETE" : "PUT",
      });
    }
  }

  function toggleCompare(part: Part) {
    setCompareParts((prev) => {
      if (prev.some((p) => p.id === part.id)) {
        return prev.filter((p) => p.id !== part.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), part];
      }
      return [...prev, part];
    });
  }

  const displayedParts =
    sortBy === "newest"
      ? parts
      : [...parts].sort((a, b) =>
        sortBy === "price_asc" ? a.price - b.price : b.price - a.price
      );

  async function handleNewsletterSubmit(e: FormEvent) {
    e.preventDefault();
    const email = newsletterEmail.trim();
    if (!email) return;
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setNewsletterSubscribed(true);
        setNewsletterEmail("");
      }
    } catch {
      // ignore network error
    }
  }

  return (
    <>
      {/* FIXED 3-TIER HEADER */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#011B43] shadow-md">
        {/* Top Utility Bar */}
        <div className="bg-[#022457] border-b border-slate-700/60">
          <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop h-8 flex items-center justify-between gap-2 text-slate-300 font-label-caps text-[11px]">
            <div className="flex items-center gap-space-lg min-w-0">
              <span className="flex items-center gap-space-xs truncate">
                <span className="material-symbols-outlined text-[13px] text-[#8270F5] shrink-0">
                  local_shipping
                </span>
                <span className="truncate sm:hidden">24/48h EU Delivery</span>
                <span className="hidden sm:inline">{ui.delivery}</span>
              </span>
              <span className="hidden md:flex items-center gap-space-xs shrink-0">
                <span className="material-symbols-outlined text-[13px] text-[#8270F5]">
                  verified
                </span>
                {ui.certified}
              </span>
            </div>

            <div className="flex items-center gap-space-lg shrink-0">
              <span className="hidden lg:flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-[13px] text-[#8270F5]">
                  assignment_return
                </span>
                {ui.returns}
              </span>
              <a
                className="hidden sm:flex items-center gap-space-xs hover:text-white transition-colors"
                href="tel:+33189452000"
              >
                <span className="material-symbols-outlined text-[13px] text-[#8270F5]">
                  support_agent
                </span>
                Expert Support: +33 1 89 45 20 00
              </a>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
                title={darkMode ? "Light mode" : "Dark mode"}
                className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-800/80 border border-slate-700 text-slate-200 hover:text-white hover:border-[#8270F5] transition-colors cursor-pointer text-[10px]"
              >
                <span className="material-symbols-outlined text-[13px] text-[#11B7A3]">
                  {darkMode ? "light_mode" : "dark_mode"}
                </span>
                <span className="hidden sm:inline">{darkMode ? "Light" : "Dark"}</span>
              </button>
              <div className="flex items-center bg-slate-800/80 rounded-full border border-slate-700 p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setLang("FR")}
                  className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${lang === "FR"
                    ? "bg-[#8270F5] text-white font-bold"
                    : "text-slate-400 hover:text-white"
                    }`}
                >
                  FR
                </button>
                <button
                  type="button"
                  onClick={() => setLang("EN")}
                  className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${lang === "EN"
                    ? "bg-[#8270F5] text-white font-bold"
                    : "text-slate-400 hover:text-white"
                    }`}
                >
                  EN
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Header Bar */}
        <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop h-16 flex items-center justify-between gap-2 sm:gap-space-lg text-white">
          <div className="flex items-center gap-2 sm:gap-space-lg min-w-0">
            <a className="flex items-center gap-2 sm:gap-space-sm group" href="#">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/triio-logo-dark.svg"
                alt="Thriio Parts"
                className="h-8 sm:h-9 w-auto object-contain"
              />
            </a>
          </div>

          <form
            onSubmit={handleHeaderSearch}
            className="flex-1 max-w-xl mx-space-md hidden xl:block"
          >
            <div className="relative flex items-center">
              <input
                id="header-search"
                name="q"
                aria-label="Search parts by OEM reference or keyword"
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                className="w-full h-11 pl-space-md pr-12 bg-[#022457] border border-slate-700 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#8270F5] transition-all rounded-lg"
                placeholder={ui.searchPlaceholder}
                type="text"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-1 top-1 bottom-1 w-9 bg-[#8270F5] hover:bg-blue-600 text-white flex items-center justify-center transition-colors rounded-lg cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  search
                </span>
              </button>
            </div>
          </form>

          <div className="flex items-center gap-2 sm:gap-space-md">
            <a
              className="hidden sm:flex items-center gap-space-xs px-space-md h-10 border border-slate-700 bg-[#022457] hover:border-[#8270F5] text-white transition-all rounded-lg"
              href="#vehicle-selector"
            >
              <span className="material-symbols-outlined text-[18px] text-[#8270F5]">
                directions_car
              </span>
              <div className="flex flex-col text-left">
                <span className="font-label-caps text-[10px] uppercase text-slate-400 leading-tight">
                  Selected Vehicle
                </span>
                <span className="font-label-caps text-[11px] text-white leading-tight font-semibold uppercase">
                  {selectedMake
                    ? `${makes.find((m) => m.id === selectedMake)?.name ?? selectedMake}${selectedYear ? ` ${selectedYear}` : ""}`
                    : "Select Vehicle"}
                </span>
              </div>
            </a>

            <button
              type="button"
              aria-label="Wishlist"
              className="w-10 h-10 flex items-center justify-center border border-slate-700 bg-[#022457] hover:border-[#8270F5] text-slate-300 hover:text-white transition-all relative rounded-lg cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                favorite
              </span>
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#8270F5] text-white font-label-caps text-[10px] rounded-full flex items-center justify-center font-bold">
                  {wishlist.length}
                </span>
              )}
            </button>

            {user && (
              <>
                <Link
                  href="/orders"
                  aria-label={ui.orders}
                  className="liquid-glass-btn flex items-center gap-1.5 h-10 px-2.5 sm:px-3 text-slate-100 hover:text-white rounded-lg font-label-caps text-[11px]"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#8270F5]">
                    receipt_long
                  </span>
                  <span className="hidden sm:inline">{ui.orders}</span>
                </Link>
                <Link
                  href="/account"
                  aria-label={ui.account}
                  className="liquid-glass-btn flex items-center gap-1.5 h-10 px-2.5 sm:px-3 text-slate-100 hover:text-white rounded-lg font-label-caps text-[11px]"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#8270F5]">
                    inbox
                  </span>
                  <span className="hidden sm:inline">{ui.account}</span>
                </Link>
                {user.role === "seller" && (
                  <Link
                    href="/seller"
                    aria-label={ui.seller}
                    className="liquid-glass-btn flex items-center gap-1.5 h-10 px-2.5 sm:px-3 text-slate-100 hover:text-white rounded-lg font-label-caps text-[11px]"
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#8270F5]">
                      storefront
                    </span>
                    <span className="hidden sm:inline">{ui.seller}</span>
                  </Link>
                )}
              </>
            )}

            <button
              type="button"
              aria-label={user ? user.email : ui.signIn}
              onClick={() => (user ? void handleLogout() : setAuthModalOpen(true))}
              className="liquid-glass-btn flex items-center gap-1.5 h-10 px-2.5 sm:px-3 text-slate-100 hover:text-white rounded-lg cursor-pointer font-label-caps text-[11px]"
              title={user ? `Signed in as ${user.email} (click to sign out)` : ui.signIn}
            >
              <span className="material-symbols-outlined text-[18px] text-[#8270F5]">
                person
              </span>
              <span className="hidden sm:inline max-w-[100px] truncate">
                {user ? user.email : ui.signIn}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="liquid-glass-btn flex items-center gap-space-xs h-10 px-space-md text-white relative rounded-lg cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px] text-[#8270F5]">
                shopping_cart
              </span>
              <span className="text-sm font-semibold hidden md:inline">
                {cartCurrency === "USD" ? "$" : "€"}
                {cartTotal.toFixed(2)}
              </span>
              <span className="w-4 h-4 bg-[#8270F5] text-white font-label-caps text-[10px] rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Navigation Bar */}
        <div className="border-t border-slate-700/60 hidden md:block">
          <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop">
            <nav className="flex items-center gap-space-xl h-11">
              <a
                aria-current="page"
                className="uppercase tracking-wider transition-colors flex items-center h-full border-b-2 border-[#8270F5] text-white font-bold text-xs font-label-caps"
                href="#"
              >
                {ui.navHome}
              </a>
              <a
                className="font-label-caps text-xs uppercase tracking-wider text-slate-300 hover:text-white hover:border-b-2 hover:border-[#8270F5] transition-colors flex items-center h-full"
                href="#catalogue"
              >
                {ui.navParts}
              </a>
              <a
                className="font-label-caps text-xs uppercase tracking-wider text-slate-300 hover:text-white hover:border-b-2 hover:border-[#8270F5] transition-colors flex items-center h-full"
                href="#vehicle-selector"
              >
                By Vehicle
              </a>
              <a
                className="font-label-caps text-xs uppercase tracking-wider text-slate-300 hover:text-white hover:border-b-2 hover:border-[#8270F5] transition-colors flex items-center h-full"
                href="#brands"
              >
                Official Brands
              </a>
              <a
                className="font-label-caps text-xs uppercase tracking-wider text-slate-300 hover:text-white hover:border-b-2 hover:border-[#8270F5] transition-colors flex items-center h-full"
                href="#deals"
              >
                Deals &amp; Offers
              </a>
              <a
                className="font-label-caps text-xs uppercase tracking-wider text-slate-300 hover:text-white hover:border-b-2 hover:border-[#8270F5] transition-colors flex items-center h-full"
                href="#workshop"
              >
                Workshop &amp; Advice
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="w-full pt-[96px] md:pt-[140px] bg-[#022457] min-h-[calc(100vh-140px)]">
        <div className="flex flex-col w-full bg-[#F7F8FC]">
          {/* SECTION 01: HERO & VEHICLE SELECTOR */}
          <section
            className="relative w-full overflow-hidden bg-[#F7F8FC] border-b border-slate-200 scroll-mt-[148px]"
            id="vehicle-selector"
          >
            <div
              className={`relative w-full min-h-[640px] flex items-center justify-center py-14 md:py-20 overflow-hidden ${darkMode
                ? "bg-[#09090B]"
                : "bg-gradient-to-b from-[#F4F6FF] via-[#F8FAFC] to-[#FFFFFF]"
                }`}
            >
              <div className="absolute inset-0 z-0 pointer-events-none">
                <Image
                  src={HERO_IMAGE}
                  alt="High Performance Vehicle"
                  fill
                  priority
                  sizes="100vw"
                  className={`object-cover object-center ${darkMode
                    ? "opacity-55 brightness-110 contrast-110"
                    : "opacity-10 brightness-110 saturate-50"
                    }`}
                />
                {darkMode ? (
                  <div className="absolute inset-0 bg-[#09090B]/55" />
                ) : (
                  <>
                    <div className="absolute inset-0 hero-engineering-grid" />
                    <div className="absolute -top-28 left-1/4 w-[480px] h-[480px] rounded-full bg-[#8270F5]/20 blur-3xl" />
                    <div className="absolute -bottom-32 right-1/4 w-[440px] h-[440px] rounded-full bg-[#11B7A3]/18 blur-3xl" />
                    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.68)_0%,rgba(248,250,252,0.22)_68%,transparent_100%)]" />
                  </>
                )}
              </div>

              <div className="relative z-10 max-w-[1440px] w-full mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop flex flex-col items-center text-center">
                <h1
                  style={{ fontFamily: 'var(--font-poppins), "Poppins", sans-serif' }}
                  className={`font-display-hero text-4xl sm:text-5xl lg:text-[56px] tracking-tight font-bold leading-[1.12] max-w-4xl mb-space-xs ${darkMode ? "text-white" : "text-[#022457]"
                    }`}
                >
                  The Right Parts.{" "}
                  <span className="text-[#8270F5] font-extrabold">
                    For Every Journey.
                  </span>
                </h1>
                <p
                  className={`text-base max-w-2xl leading-relaxed mb-10 ${darkMode ? "text-slate-300" : "text-[#334155]"
                    }`}
                >
                  Genuine OEM and certified aftermarket replacement parts for
                  all vehicle marques. Precision engineering, manufacturer
                  compliance, and 24h express dispatch across Europe.
                </p>

                {/* Vehicle Search Panel */}
                <div
                  className={`w-full max-w-6xl mt-2 rounded-2xl border p-7 md:p-10 text-left ${darkMode
                    ? "bg-[#141417] border-[#27272A] shadow-xl"
                    : "bg-white border-slate-200 shadow-[0_20px_50px_rgba(2,36,87,0.08)]"
                    }`}
                >
                  <div
                    className={`flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b ${darkMode ? "border-[#27272A]" : "border-[#E2E8F0]"
                      }`}
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setVehicleTab("car")}
                        className={`px-5 py-2.5 rounded-full border font-label-caps text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all ${vehicleTab === "car"
                          ? "bg-[#8270F5] border-[#8270F5] text-white font-semibold shadow-sm hover:bg-[#6D5AE6]"
                          : darkMode
                            ? "bg-[#18181B] border-[#27272A] text-slate-200 hover:bg-[#8270F5] hover:border-[#8270F5] hover:text-white"
                            : "bg-[#F1F5F9] border-slate-300 text-[#022457] hover:bg-[#8270F5] hover:border-[#8270F5] hover:text-white"
                          }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          tune
                        </span>
                        Select Your Vehicle (Make / Model)
                      </button>
                      <button
                        type="button"
                        onClick={() => setVehicleTab("vin")}
                        className={`px-5 py-2.5 rounded-full border font-label-caps text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all ${vehicleTab === "vin"
                          ? "bg-[#8270F5] border-[#8270F5] text-white font-semibold shadow-sm hover:bg-[#6D5AE6]"
                          : darkMode
                            ? "bg-[#18181B] border-[#27272A] text-slate-200 hover:bg-[#8270F5] hover:border-[#8270F5] hover:text-white"
                            : "bg-[#F1F5F9] border-slate-300 text-[#022457] hover:bg-[#8270F5] hover:border-[#8270F5] hover:text-white"
                          }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          pin
                        </span>
                        Search by Plate / VIN / OEM Ref
                      </button>
                    </div>
                  </div>

                  {vehicleTab === "car" ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 md:gap-7 items-end">
                      <div className="lg:col-span-2">
                        <label
                          htmlFor="vehicle-make"
                          className={`block font-label-caps text-[11px] uppercase tracking-wider mb-1.5 ${darkMode ? "text-slate-200" : "text-[#64748B]"
                            }`}
                        >
                          1. Make
                        </label>
                        <div className="relative">
                          <select
                            id="vehicle-make"
                            name="make"
                            value={selectedMake}
                            onChange={(e) => handleMakeChange(e.target.value)}
                            className={`w-full h-12 pl-3.5 pr-8 text-sm border focus:border-[#8270F5] focus:ring-1 focus:ring-[#8270F5] transition-all appearance-none cursor-pointer rounded-xl font-medium ${darkMode
                              ? "bg-[#09090B] text-white border-[#27272A]"
                              : "bg-[#F7F8FC] text-[#022457] border-[#E2E8F0]"
                              }`}
                          >
                            <option value="">All makes...</option>
                            {makes.map((m) => (
                              <option key={m.id} value={m.id}>
                                {m.name}
                              </option>
                            ))}
                          </select>
                          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-[18px]">
                            expand_more
                          </span>
                        </div>
                      </div>

                      <div className="lg:col-span-3">
                        <label
                          htmlFor="vehicle-model"
                          className={`block font-label-caps text-[11px] uppercase tracking-wider mb-1.5 ${darkMode ? "text-slate-200" : "text-[#64748B]"
                            }`}
                        >
                          2. Model
                        </label>
                        <div className="relative">
                          <select
                            id="vehicle-model"
                            name="model"
                            value={selectedModel}
                            onChange={(e) => setSelectedModel(e.target.value)}
                            className={`w-full h-12 pl-3.5 pr-8 text-sm border focus:border-[#8270F5] focus:ring-1 focus:ring-[#8270F5] transition-all appearance-none cursor-pointer rounded-xl font-medium ${darkMode
                              ? "bg-[#09090B] text-white border-[#27272A]"
                              : "bg-[#F7F8FC] text-[#022457] border-[#E2E8F0]"
                              }`}
                          >
                            <option value="">Select model...</option>
                            {models.map((mod) => (
                              <option key={mod.id} value={mod.id}>
                                {mod.name} ({mod.year_from}
                                {mod.year_to ? `-${mod.year_to}` : "+"})
                              </option>
                            ))}
                          </select>
                          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-[18px]">
                            expand_more
                          </span>
                        </div>
                      </div>

                      <div className="lg:col-span-2">
                        <label
                          htmlFor="vehicle-year"
                          className={`block font-label-caps text-[11px] uppercase tracking-wider mb-1.5 ${darkMode ? "text-slate-200" : "text-[#64748B]"
                            }`}
                        >
                          3. Year
                        </label>
                        <div className="relative">
                          <select
                            id="vehicle-year"
                            name="year"
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className={`w-full h-12 pl-3.5 pr-8 text-sm border focus:border-[#8270F5] focus:ring-1 focus:ring-[#8270F5] transition-all appearance-none cursor-pointer rounded-xl font-medium ${darkMode
                              ? "bg-[#09090B] text-white border-[#27272A]"
                              : "bg-[#F7F8FC] text-[#022457] border-[#E2E8F0]"
                              }`}
                          >
                            <option value="">All years...</option>
                            <option value="2024">2024</option>
                            <option value="2023">2023</option>
                            <option value="2022">2022</option>
                            <option value="2021">2021</option>
                            <option value="2020">2020</option>
                          </select>
                          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-[18px]">
                            expand_more
                          </span>
                        </div>
                      </div>

                      <div className="lg:col-span-3">
                        <label
                          htmlFor="vehicle-engine"
                          className={`block font-label-caps text-[11px] uppercase tracking-wider mb-1.5 ${darkMode ? "text-slate-200" : "text-[#64748B]"
                            }`}
                        >
                          4. Engine &amp; Trim
                        </label>
                        <div className="relative">
                          <select
                            id="vehicle-engine"
                            name="engine"
                            value={selectedEngine}
                            onChange={(e) => setSelectedEngine(e.target.value)}
                            className={`w-full h-12 pl-3.5 pr-9 text-sm border focus:border-[#8270F5] focus:ring-1 focus:ring-[#8270F5] transition-all appearance-none cursor-pointer rounded-xl font-medium ${darkMode
                              ? "bg-[#09090B] text-white border-[#27272A]"
                              : "bg-[#F7F8FC] text-[#022457] border-[#E2E8F0]"
                              }`}
                          >
                            <option value="">All engines &amp; trims...</option>
                            <option value="420d">2.0 420d MHEV (190 hp)</option>
                            <option value="430i">2.0 430i (245 hp)</option>
                            <option value="m440i">3.0 M440i xDrive (374 hp)</option>
                            <option value="1.2p">1.2 PureTech (130 hp)</option>
                          </select>
                          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-[18px]">
                            expand_more
                          </span>
                        </div>
                      </div>

                      <div className="lg:col-span-2">
                        <button
                          type="button"
                          onClick={handleVehicleSearch}
                          className={`liquid-glass-btn-primary w-full h-12 font-label-caps text-xs uppercase tracking-wider flex items-center justify-center gap-2 font-semibold cursor-pointer ${darkMode ? "text-white" : "text-[#022457] hover:text-white"
                            }`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            search
                          </span>
                          <span>Search Parts</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-7 items-end">
                      <div className="md:col-span-5">
                        <label
                          htmlFor="vehicle-plate"
                          className={`block font-label-caps text-[11px] uppercase tracking-wider mb-1.5 ${darkMode ? "text-slate-200" : "text-[#64748B]"
                            }`}
                        >
                          License Plate / Vehicle Registration
                        </label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3.5 font-headline-md text-sm font-bold text-[#8270F5]">
                            EU
                          </span>
                          <input
                            id="vehicle-plate"
                            name="plate"
                            value={plateInput}
                            onChange={(e) => setPlateInput(e.target.value)}
                            className={`w-full h-12 pl-12 pr-3 uppercase font-headline-md text-sm tracking-wider border focus:border-[#8270F5] focus:ring-1 focus:ring-[#8270F5] placeholder:text-slate-400 focus:outline-none rounded-xl ${darkMode
                              ? "bg-[#09090B] border-[#27272A] text-white"
                              : "bg-[#F7F8FC] border-[#E2E8F0] text-[#022457]"
                              }`}
                            placeholder="AB-123-CD or GB21 ABC"
                            type="text"
                          />
                        </div>
                      </div>

                      <div className="md:col-span-5">
                        <label
                          htmlFor="vehicle-oem"
                          className={`block font-label-caps text-[11px] uppercase tracking-wider mb-1.5 ${darkMode ? "text-slate-200" : "text-[#64748B]"
                            }`}
                        >
                          Or OEM Manufacturer / Supplier Part Number
                        </label>
                        <input
                          id="vehicle-oem"
                          name="oem"
                          value={oemInput}
                          onChange={(e) => setOemInput(e.target.value)}
                          className={`w-full h-12 px-3.5 text-sm border focus:border-[#8270F5] focus:ring-1 focus:ring-[#8270F5] placeholder:text-slate-400 focus:outline-none rounded-xl ${darkMode
                            ? "bg-[#09090B] border-[#27272A] text-white"
                            : "bg-[#F7F8FC] border-[#E2E8F0] text-[#022457]"
                            }`}
                          placeholder="e.g. 34116860017, BR-99824, 0986048..."
                          type="text"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <button
                          type="button"
                          onClick={handleVinOemSearch}
                          className={`liquid-glass-btn-primary w-full h-12 font-label-caps text-xs uppercase tracking-wider flex items-center justify-center gap-2 font-semibold cursor-pointer ${darkMode ? "text-white" : "text-[#022457] hover:text-white"
                            }`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            search
                          </span>
                          <span>Identify Part</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Trust Badges */}
                <div
                  className={`flex flex-wrap items-center justify-center gap-y-3 gap-x-10 font-label-caps text-xs mt-10 ${darkMode ? "text-slate-200" : "text-[#64748B]"
                    }`}
                >
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#8270F5] text-[16px]">
                      verified
                    </span>
                    Manufacturer Warranty
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#8270F5] text-[16px]">
                      bolt
                    </span>
                    24h Express Dispatch
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#8270F5] text-[16px]">
                      published_with_changes
                    </span>
                    30-Day Returns
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 02: BRAND STRIP */}
          <section
            className="w-full bg-[#F1F5F9] py-3.5 border-y border-slate-200"
            id="brands"
          >
            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop">
              <div className="brand-marquee-wrap brand-marquee-fade overflow-hidden py-1">
                <div className="brand-marquee-track gap-3">
                  {[...BRAND_MARQUES, ...BRAND_MARQUES].map((brand, idx) => (
                    <button
                      key={`${brand}-${idx}`}
                      type="button"
                      onClick={() => {
                        void queryPartsApi({
                          q: brand,
                          label: `Brand: ${brand}`,
                        });
                        document
                          .getElementById("oem-catalogue")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white hover:border-[#8270F5] text-[#022457] font-label-caps text-xs font-bold tracking-widest shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${idx % 2 === 0 ? "bg-[#8270F5]" : "bg-[#11B7A3]"
                          }`}
                      />
                      {brand}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 03: OFFICIAL PARTS & SYSTEMS */}
          <section
            className="w-full bg-[#022457] text-white py-space-xl my-space-lg relative overflow-hidden border-y border-slate-700/80"
            id="catalogue"
          >
            <div className="absolute -top-40 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-40 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop relative z-10">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-space-xl gap-space-lg">
                <div className="space-y-space-xs">
                  <h2 className="font-headline-lg text-3xl lg:text-4xl text-white font-extrabold tracking-tight">
                    {ui.catalogueTitle}
                  </h2>
                  <p className="text-slate-300 max-w-xl text-sm md:text-base leading-relaxed">
                    Every component is engineered to stringent original
                    manufacturer tolerances, certified for absolute safety and
                    sustained road endurance.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 font-label-caps text-xs">
                  {SYSTEM_TABS.map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => handleSystemTab(tab)}
                      className={`px-3.5 py-1.5 rounded-full cursor-pointer ${activeSystem === tab
                        ? "liquid-glass-btn-primary text-white font-semibold"
                        : "liquid-glass-btn text-slate-200 hover:text-white"
                        }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-space-md">
                {visibleCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id, cat.name)}
                    className={`group bg-[#062B66] border rounded-2xl p-3 sm:p-space-md shadow-lg transition-all flex flex-col justify-between text-left cursor-pointer relative overflow-hidden ${activeCategory === cat.id
                      ? "border-[#8270F5] bg-[#0B357A]"
                      : "border-slate-700 hover:border-[#8270F5] hover:bg-[#0B357A]"
                      }`}
                  >
                    <div className="w-full h-20 sm:h-36 bg-[#022457] rounded-xl p-2 sm:p-3 mb-2 sm:mb-space-sm flex items-center justify-center overflow-hidden border border-slate-700 group-hover:scale-105 transition-transform duration-300">
                      <span className="material-symbols-outlined text-[34px] sm:text-[52px] text-[#8270F5] group-hover:text-blue-300 transition-colors">
                        {getCategoryIcon(`${cat.id} ${cat.name} ${cat.subtitle ?? ""}`)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-headline-sm text-sm sm:text-base font-bold text-white group-hover:text-blue-300 transition-colors leading-snug line-clamp-1">
                        {cat.name}
                      </h3>
                      <p className="hidden sm:block text-[11px] text-slate-400 mt-1 line-clamp-1">
                        {cat.subtitle}
                      </p>
                      <span className="font-label-caps text-[10px] text-[#8270F5] group-hover:text-blue-300 uppercase tracking-wider inline-flex items-center gap-1 mt-1.5 sm:mt-2.5 font-medium">
                        {ui.exploreParts}{" "}
                        <span className="material-symbols-outlined text-[12px]">
                          arrow_forward
                        </span>
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 04: TOP-RATED GENUINE OEM PARTS */}
          <section
            className="w-full bg-[#F7F8FC] py-space-xl border-y border-slate-200"
            id="oem-catalogue"
          >
            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop">
              <div className="flex flex-col xl:flex-row xl:items-end justify-between mb-space-lg gap-4">
                <div className="shrink-0">
                  <div className="inline-flex items-center gap-space-xs px-2.5 py-1 bg-[#F0EDFF] border border-[#8270F5]/30 rounded text-[#6954D9] font-label-caps text-[11px] tracking-widest uppercase mb-space-xs font-semibold">
                    REFERENCE CATALOG
                  </div>
                  <h2 className="font-headline-lg text-2xl sm:text-3xl text-[#022457] font-bold tracking-tight whitespace-nowrap">
                    Top-Rated Genuine OEM Parts
                  </h2>
                </div>

                <div className="flex flex-wrap items-center xl:justify-end gap-2">
                  {!backendConnected && (
                    <span className="font-label-caps text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded whitespace-nowrap">
                      Backend offline (localhost:3000)
                    </span>
                  )}
                  <span className="font-label-caps text-[11px] text-slate-600 bg-white border border-slate-200 px-2.5 py-1.5 rounded max-w-full truncate">
                    Filter: {filterLabel}
                  </span>
                  <select
                    id="catalog-sort"
                    name="sort"
                    aria-label="Sort parts"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as "newest" | "price_asc" | "price_desc")
                    }
                    className="font-label-caps text-[11px] text-slate-700 bg-white border border-slate-200 px-2.5 py-1.5 rounded cursor-pointer whitespace-nowrap"
                  >
                    <option value="newest">Sort: Featured</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                  <div className="flex items-center border border-slate-200 rounded bg-white overflow-hidden shrink-0">
                    <button
                      type="button"
                      onClick={() => setViewMode("grid")}
                      aria-label="Grid view"
                      className={`px-2.5 py-1.5 text-[11px] font-label-caps cursor-pointer ${viewMode === "grid"
                        ? "bg-[#8270F5] text-white"
                        : "text-slate-600 hover:bg-slate-100"
                        }`}
                    >
                      Grid
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("list")}
                      aria-label="List view"
                      className={`px-2.5 py-1.5 text-[11px] font-label-caps cursor-pointer ${viewMode === "list"
                        ? "bg-[#8270F5] text-white"
                        : "text-slate-600 hover:bg-slate-100"
                        }`}
                    >
                      List
                    </button>
                  </div>
                  {filterLabel !== "Certified OEM Manufacturers" && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSystem("All Systems");
                        setActiveCategory("");
                        setHeaderSearch("");
                        setOemInput("");
                        setPlateInput("");
                        setParts(initialParts);
                        setFilterLabel("Certified OEM Manufacturers");
                      }}
                      className="font-label-caps text-xs text-[#8270F5] hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              {isSearching ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-slate-200 rounded-xl p-space-md space-y-3"
                    >
                      <div className="h-44 rounded-lg skeleton-shimmer" />
                      <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                      <div className="h-5 w-4/5 rounded skeleton-shimmer" />
                      <div className="h-7 w-1/3 rounded skeleton-shimmer" />
                      <div className="h-10 rounded-lg skeleton-shimmer" />
                    </div>
                  ))}
                </div>
              ) : displayedParts.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
                  <div>
                    <p className="font-headline-sm text-lg font-bold text-[#022457]">
                      No matching OEM parts found
                    </p>
                    <p className="text-sm text-slate-500 mt-1">
                      Try another SKU, OEM reference, or reset the active filter.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSystem("All Systems");
                        setActiveCategory("");
                        setSelectedMake("");
                        setSelectedModel("");
                        setSelectedYear("");
                        setSelectedEngine("");
                        setHeaderSearch("");
                        setOemInput("");
                        setPlateInput("");
                        setFilterLabel("Certified OEM Manufacturers");
                        void queryPartsApi({ label: "Certified OEM Manufacturers" });
                      }}
                      className="h-10 px-5 rounded-full bg-[#8270F5] hover:bg-[#6D5AE6] text-white font-label-caps text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer"
                    >
                      Reset Filters &amp; Retry
                    </button>
                    {!backendConnected && (
                      <button
                        type="button"
                        onClick={() => {
                          setParts(OEM_PARTS);
                          setFilterLabel("Sample OEM Reference Catalog");
                        }}
                        className="h-10 px-5 rounded-full border border-slate-300 bg-slate-100 hover:border-[#8270F5] text-[#022457] font-label-caps text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer"
                      >
                        Load Sample OEM Parts
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div
                  className={
                    viewMode === "list"
                      ? "grid grid-cols-1 gap-space-md"
                      : "grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-space-md"
                  }
                >
                  {displayedParts.map((part) => (
                    <PartCard
                      key={part.id}
                      part={part}
                      viewMode={viewMode}
                      isWishlisted={wishlist.includes(part.id)}
                      isCompared={compareParts.some((p) => p.id === part.id)}
                      onToggleWishlist={toggleWishlist}
                      onToggleCompare={toggleCompare}
                      onQuickView={(id) => setSelectedSku(id)}
                      onAddToCart={(p) => void handleAddToCart(p)}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* SECTION 05: PROMOTIONAL EDITORIAL BANNERS */}
          <section
            className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop py-space-xl w-full"
            id="deals"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-space-lg">
              <div className="bg-white border border-slate-200 rounded-xl p-space-xl relative overflow-hidden flex flex-col justify-between shadow-sm">
                <div className="space-y-space-sm max-w-md relative z-10">
                  <span className="inline-block px-3 py-1 bg-slate-100 border border-slate-200 rounded-lg text-[#022457] font-label-caps text-[11px] uppercase tracking-wider font-semibold">
                    WORKSHOP PROGRAM 2025
                  </span>
                  <h3 className="font-headline-lg text-2xl font-bold text-[#022457] tracking-tight">
                    Premium Oil Service &amp; Inspection Packages
                  </h3>
                  <p className="text-slate-600">
                    Enjoy up to{" "}
                    <span className="text-[#8270F5] font-bold">
                      35% off complete maintenance bundles
                    </span>{" "}
                    including 5L manufacturer-certified synthetic oil and 4 OEM
                    filters (oil, air, cabin, fuel).
                  </p>
                </div>
                <div className="pt-space-lg relative z-10">
                  <a
                    className="h-11 px-space-md bg-[#8270F5] hover:bg-blue-600 text-white font-label-caps text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors font-semibold rounded-lg"
                    href="#workshop"
                  >
                    <span>View Service Bundles</span>
                    <span className="material-symbols-outlined text-[18px]">
                      arrow_forward
                    </span>
                  </a>
                </div>
                <div className="banner-decor-circle absolute -right-8 -bottom-8 w-48 h-48 rounded-full bg-slate-100 opacity-60 pointer-events-none" />
              </div>

              <div className="bg-[#011B43] text-white border border-slate-700 rounded-xl p-space-xl relative overflow-hidden flex flex-col justify-between shadow-md">
                <div className="space-y-space-sm max-w-md relative z-10">
                  <span className="inline-block px-3 py-1 bg-[#8270F5] text-white rounded-lg font-label-caps text-[11px] uppercase tracking-wider font-semibold">
                    SAFETY &amp; TRACK ENDURANCE
                  </span>
                  <h3 className="font-headline-lg text-2xl font-bold text-white tracking-tight">
                    High Endurance Braking Systems
                  </h3>
                  <p className="text-slate-300">
                    Never compromise on stopping distance. Upgrade your vehicle
                    with thermo-treated vented discs and ECE R90-certified
                    high-friction pads engineered for sustained stopping power.
                  </p>
                </div>
                <div className="pt-space-lg relative z-10">
                  <a
                    className="h-11 px-space-md bg-[#8270F5] hover:bg-blue-600 text-white font-label-caps text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors font-semibold rounded-lg"
                    href="#catalogue"
                  >
                    <span>Upgrade Braking Systems</span>
                    <span className="material-symbols-outlined text-[18px]">
                      speed
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION 06: WHY CHOOSE US */}
          <section className="w-full bg-white py-space-xl border-y border-slate-200">
            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop">
              <div className="text-center max-w-2xl mx-auto mb-space-xl space-y-space-xs">
                <span className="font-label-caps text-[11px] uppercase tracking-widest text-[#8270F5] font-bold">
                  AutoParts Excellence
                </span>
                <h2 className="font-headline-lg text-3xl text-[#022457] font-bold tracking-tight">
                  Why Drivers &amp; Garages Trust Us
                </h2>
                <p className="text-slate-600">
                  An industrial-grade spare parts platform built for motorsport
                  enthusiasts, certified independent workshops, and commercial
                  fleets.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-space-md">
                {TRUST_PILLARS.map((item) => (
                  <div
                    key={item.title}
                    className="trust-pillar-card bg-[#F7F8FC] border border-slate-200 p-space-md rounded-lg flex flex-col space-y-space-xs shadow-sm"
                  >
                    <div className="w-10 h-10 rounded bg-[#8270F5] text-white flex items-center justify-center mb-1">
                      <span className="material-symbols-outlined text-[20px]">
                        {item.icon}
                      </span>
                    </div>
                    <h4 className="font-headline-sm text-base font-bold text-[#022457]">
                      {item.title}
                    </h4>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 07: VERIFIED DRIVER REVIEWS */}
          <section className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop py-space-xl w-full">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-xl gap-space-md">
              <div>
                <div className="inline-flex items-center gap-space-xs px-2.5 py-1 bg-blue-50 border border-blue-200 rounded text-[#8270F5] font-label-caps text-[11px] tracking-widest uppercase mb-space-xs font-semibold">
                  Customer Trust
                </div>
                <h2 className="font-headline-lg text-3xl text-[#022457] font-bold tracking-tight">
                  Verified Driver Reviews
                </h2>
              </div>

              <div className="flex items-center gap-space-md bg-white border border-slate-200 p-space-sm px-space-md rounded-lg shadow-sm">
                <div className="font-headline-lg text-2xl font-bold text-[#022457] leading-none font-mono">
                  4.8
                  <span className="text-slate-500 text-base font-normal">
                    /5
                  </span>
                </div>
                <div className="text-left text-[12px] text-slate-600">
                  <div className="flex text-[#8270F5]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className="material-symbols-outlined star-filled text-[16px]"
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <span>Over 14,500 verified orders</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-lg">
              {VERIFIED_REVIEWS.map((review) => (
                <div
                  key={review.id}
                  className="bg-white border border-slate-200 p-space-lg rounded-xl shadow-sm flex flex-col justify-between"
                >
                  <div className="space-y-space-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex text-[#8270F5]">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <span
                            key={i}
                            className="material-symbols-outlined star-filled text-[16px]"
                          >
                            star
                          </span>
                        ))}
                      </div>
                      <span className="font-label-caps text-[11px] text-slate-400">
                        {review.dateLabel}
                      </span>
                    </div>
                    <p className="text-sm text-[#022457] leading-relaxed italic">
                      {review.quote}
                    </p>
                  </div>

                  <div className="pt-space-md flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-headline-md text-base font-bold text-[#8270F5]">
                      {review.initial}
                    </div>
                    <div>
                      <h5 className="font-headline-sm text-sm font-bold text-[#022457]">
                        {review.author}
                      </h5>
                      <span className="text-[12px] text-slate-500">
                        {review.vehicle}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 08: NEWSLETTER */}
          <section
            className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop pb-space-xl w-full"
            id="workshop"
          >
            <div className="bg-[#011B43] text-white rounded-2xl p-space-xl relative overflow-hidden shadow-xl border border-slate-700">
              <div className="max-w-2xl relative z-10 space-y-space-md">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#062B66] rounded-lg text-blue-300 font-label-caps text-[11px] uppercase tracking-wider border border-slate-700">
                  <span className="w-2 h-2 rounded-full bg-[#8270F5]" />
                  Privileges &amp; Technical Bulletins
                </div>
                <h2 className="font-headline-lg text-3xl text-white font-bold tracking-tight">
                  Join the AutoParts Circle
                </h2>
                <p className="text-slate-300 leading-relaxed">
                  Get early access to manufacturer stock releases, step-by-step
                  mechanical installation guides, and receive{" "}
                  <span className="text-white font-bold">€10 off</span> your
                  first order of mechanical components.
                </p>

                {newsletterSubscribed ? (
                  <div className="px-4 py-3 rounded-lg bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-sm font-medium">
                    Welcome to the AutoParts Circle! Your €10 welcome voucher
                    has been sent.
                  </div>
                ) : (
                  <form
                    className="flex flex-col sm:flex-row gap-space-xs pt-space-xs"
                    onSubmit={handleNewsletterSubmit}
                  >
                    <input
                      id="newsletter-email"
                      name="email"
                      aria-label="Newsletter email address"
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      className="h-12 px-4 bg-[#022457] border border-slate-700 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#8270F5] flex-1 rounded-lg"
                      placeholder="Enter your business or personal email..."
                      required
                      type="email"
                    />
                    <button
                      className="h-12 px-space-lg bg-[#8270F5] hover:bg-blue-600 text-white font-label-caps text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 whitespace-nowrap shadow-sm font-semibold rounded-lg cursor-pointer"
                      type="submit"
                    >
                      <span>Join the Circle</span>
                      <span className="material-symbols-outlined text-[18px]">
                        send
                      </span>
                    </button>
                  </form>
                )}

                <p className="text-[11px] text-slate-400">
                  By subscribing, you agree to receive our technical engineering
                  updates. One-click unsubscribe anytime. GDPR compliant.
                </p>
              </div>
              <div className="absolute -right-12 -bottom-16 select-none pointer-events-none opacity-5 font-headline-lg text-[260px] font-extrabold text-white leading-none">
                OEM
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full bg-[#011B43] text-slate-300 pt-space-xl pb-space-lg border-t border-slate-700/80">
        <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-space-xl pb-space-xl border-b border-slate-700">
            <div className="lg:col-span-2 space-y-space-md">
              <div className="flex items-center gap-space-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/triio-logo-dark.svg"
                  alt="Thriio Parts"
                  className="h-9 w-auto object-contain"
                />
              </div>
              <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
                European distributor of certified genuine OEM components and
                tier-one automotive manufacturers. Dedicated to precision
                engineering and road reliability.
              </p>
              <div className="flex items-center gap-space-sm pt-space-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#022457] border border-slate-700 text-slate-200 font-label-caps text-[11px] uppercase tracking-wider rounded-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8270F5]" />
                  100% OEM Certified
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#022457] border border-slate-700 text-slate-200 font-label-caps text-[11px] uppercase tracking-wider rounded-lg">
                  <span className="material-symbols-outlined text-[13px] text-[#8270F5]">
                    lock
                  </span>
                  VIN &amp; SIV Verified
                </span>
              </div>
            </div>

            <div>
              <h4 className="font-headline-sm text-white mb-space-md uppercase tracking-wider text-[12px] font-semibold">
                Specialized Catalogue
              </h4>
              <ul className="space-y-space-sm text-sm">
                <li className="hover:text-[#8270F5] transition-colors cursor-pointer">
                  High Performance Braking
                </li>
                <li className="hover:text-[#8270F5] transition-colors cursor-pointer">
                  Engine &amp; Timing Systems
                </li>
                <li className="hover:text-[#8270F5] transition-colors cursor-pointer">
                  Filtration &amp; Service Kits
                </li>
                <li className="hover:text-[#8270F5] transition-colors cursor-pointer">
                  Suspension &amp; Road Handling
                </li>
                <li className="hover:text-[#8270F5] transition-colors cursor-pointer">
                  Exhaust &amp; Emission Controls
                </li>
                <li className="hover:text-[#8270F5] transition-colors cursor-pointer">
                  Lighting &amp; Electronics
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-headline-sm text-white mb-space-md uppercase tracking-wider text-[12px] font-semibold">
                Official Marques
              </h4>
              <ul className="space-y-space-sm text-sm">
                <li className="hover:text-[#8270F5] transition-colors cursor-pointer">
                  BMW Group &amp; M Performance
                </li>
                <li className="hover:text-[#8270F5] transition-colors cursor-pointer">
                  Peugeot &amp; Stellantis
                </li>
                <li className="hover:text-[#8270F5] transition-colors cursor-pointer">
                  Renault &amp; Alpine OEM
                </li>
                <li className="hover:text-[#8270F5] transition-colors cursor-pointer">
                  Mercedes-Benz &amp; AMG
                </li>
                <li className="hover:text-[#8270F5] transition-colors cursor-pointer">
                  Volkswagen &amp; Audi Sport
                </li>
                <li className="hover:text-[#8270F5] transition-colors cursor-pointer">
                  Toyota &amp; BYD Motors
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-headline-sm text-white mb-space-md uppercase tracking-wider text-[12px] font-semibold">
                The AutoParts Circle
              </h4>
              <p className="text-sm text-slate-400 mb-space-sm">
                Subscribe to receive technical bulletins, vehicle recall
                notices, and exclusive engineering privileges.
              </p>
              <div className="space-y-space-xs">
                <input
                  id="footer-newsletter-email"
                  name="footer_email"
                  aria-label="Footer newsletter email address"
                  className="w-full h-10 px-space-sm bg-[#022457] border border-slate-700 text-white placeholder:text-slate-500 text-sm rounded-lg focus:outline-none focus:border-[#8270F5]"
                  placeholder="Your email address..."
                  type="email"
                />
                <button
                  type="button"
                  onClick={() => setNewsletterSubscribed(true)}
                  className="w-full h-10 bg-[#8270F5] hover:bg-blue-600 text-white font-label-caps text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-space-xs font-semibold cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    send
                  </span>
                  Join the Circle
                </button>
              </div>
            </div>
          </div>

          <div className="pt-space-lg flex flex-col xl:flex-row items-center justify-between gap-4 text-sm text-slate-400">
            <div className="flex flex-wrap items-center justify-center xl:justify-start gap-x-2.5 gap-y-1.5 font-label-caps text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-1 text-slate-300 whitespace-nowrap">
                <span className="material-symbols-outlined text-[14px] text-[#8270F5]">
                  verified_user
                </span>
                100% SSL Secure Checkout
              </span>
              <span>•</span>
              <span className="whitespace-nowrap">Credit Card</span>
              <span>•</span>
              <span className="whitespace-nowrap">Visa / Mastercard</span>
              <span>•</span>
              <span className="whitespace-nowrap">Apple Pay</span>
              <span>•</span>
              <span className="whitespace-nowrap">PayPal</span>
              <span>•</span>
              <span className="whitespace-nowrap">Interest-Free Financing</span>
            </div>
            <div className="flex flex-wrap items-center justify-center xl:justify-end gap-x-5 gap-y-1.5 text-[12px]">
              <a className="hover:text-white transition-colors whitespace-nowrap" href="#">
                Legal Notice
              </a>
              <a className="hover:text-white transition-colors whitespace-nowrap" href="#">
                Terms &amp; Conditions
              </a>
              <a className="hover:text-white transition-colors whitespace-nowrap" href="#">
                Privacy Policy
              </a>
              <span className="whitespace-nowrap">© 2025 AutoParts International. All rights reserved.</span>
            </div>
          </div>
        </div>
      </footer>

      {/* OEM PART DETAILS MODAL (backed by /api/parts/[sku]) */}
      {selectedSku && (
        <PartDetailModal
          key={selectedSku}
          sku={selectedSku}
          onClose={() => setSelectedSku(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(u) => {
          setUser(u);
          void refreshCart();
          void refreshWishlist();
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
          setAuthModalOpen(true);
        }}
        onRemoveItem={handleRemoveFromCart}
        onCheckoutSuccess={refreshCart}
      />

      {compareParts.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-[#022457] border border-slate-700 text-white rounded-2xl px-3.5 sm:px-4 py-2.5 sm:py-3 shadow-2xl flex items-center justify-between gap-3 sm:gap-4 w-[calc(100%-24px)] sm:w-auto max-w-[95vw] whitespace-nowrap">
          <span className="font-label-caps text-xs uppercase text-slate-300">
            Compare ({compareParts.length}/3)
          </span>
          <div className="hidden sm:flex items-center gap-2 text-xs">
            {compareParts.map((p) => (
              <span key={p.id} className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 truncate max-w-[140px]">
                {p.name}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="liquid-glass-btn-primary px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Compare Now
            </button>
            <button
              type="button"
              onClick={() => {
                setCompareParts([]);
                setCompareOpen(false);
              }}
              className="text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {compareOpen && compareParts.length > 0 && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#022457]/75 p-4"
          onClick={() => setCompareOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Compare parts"
        >
          <div
            className="w-full max-w-3xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 bg-[#011B43] text-white">
              <strong className="font-label-caps text-xs uppercase tracking-wider">
                Side-by-Side Comparison
              </strong>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="p-6 overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="py-2 pr-4 text-slate-500 font-label-caps text-xs uppercase">Spec</th>
                    {compareParts.map((p) => (
                      <th key={p.id} className="py-2 px-3 font-bold text-[#022457]">
                        {p.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2.5 pr-4 text-slate-500">Price</td>
                    {compareParts.map((p) => (
                      <td key={p.id} className="py-2.5 px-3 font-bold text-[#8270F5]">
                        {p.currency === "USD" ? "$" : "€"}{p.price.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-slate-500">Brand / Condition</td>
                    {compareParts.map((p) => (
                      <td key={p.id} className="py-2.5 px-3 uppercase text-xs">
                        {p.brand} ({p.condition ?? "OEM"})
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-slate-500">OEM Reference</td>
                    {compareParts.map((p) => (
                      <td key={p.id} className="py-2.5 px-3 font-mono text-xs">
                        {p.oemRef}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 text-slate-500">Dispatch</td>
                    {compareParts.map((p) => (
                      <td key={p.id} className="py-2.5 px-3 text-xs text-emerald-600">
                        {p.dispatchTime}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
