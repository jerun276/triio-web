"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { OEM_PARTS, type Part } from "@/data/parts";
import { PartCard } from "./PartCard";
import { PartImage } from "./PartImage";
import { PartDetailModal } from "./PartDetailModal";
import { AuthModal } from "./AuthModal";
import { CartDrawer, type CartItem } from "./CartDrawer";

type StoryId =
  | "tokens"
  | "buttons"
  | "part-card"
  | "part-image"
  | "cart-drawer"
  | "auth-modal"
  | "part-detail-modal"
  | "hero-surface";

type ViewportMode = "desktop" | "tablet" | "mobile";

interface LogEntry {
  id: number;
  time: string;
  event: string;
  detail: string;
}

const STORIES: Array<{
  id: StoryId;
  group: "Foundation" | "Catalog" | "Overlays";
  label: string;
  icon: string;
}> = [
  { id: "tokens", group: "Foundation", label: "Colors & Typography", icon: "palette" },
  { id: "buttons", group: "Foundation", label: "Buttons, Badges & Skeletons", icon: "smart_button" },
  { id: "hero-surface", group: "Foundation", label: "Hero Engineering Grid", icon: "grid_on" },
  { id: "part-card", group: "Catalog", label: "PartCard (All States)", icon: "view_agenda" },
  { id: "part-image", group: "Catalog", label: "PartImage & Fallbacks", icon: "image" },
  { id: "cart-drawer", group: "Overlays", label: "CartDrawer", icon: "shopping_cart" },
  { id: "auth-modal", group: "Overlays", label: "AuthModal", icon: "person" },
  { id: "part-detail-modal", group: "Overlays", label: "PartDetailModal", icon: "precision_manufacturing" },
];

const SAMPLE_PART_NEW: Part = {
  ...(OEM_PARTS[0] ?? {
    id: "sb-1",
    sku: "BR-99824-FR",
    oemRef: "34116860017",
    brand: "BREMBO GT",
    name: "Front Ventilated Drilled Brake Discs 380mm",
    category: "braking",
    system: "Chassis" as const,
    price: 189.0,
    originalPrice: 235.0,
    discountPercent: 20,
    rating: 4.9,
    reviewsCount: 128,
    inStock: true,
    dispatchTime: "Dispatched in 24h",
    image: "",
    compatibleMakes: ["bmw", "audi"],
    specs: { Diameter: "380 mm" },
    description: "High-carbon thermo-treated vented brake discs.",
  }),
  condition: "new",
};

const SAMPLE_PART_REFURB: Part = {
  ...SAMPLE_PART_NEW,
  id: "sb-2",
  sku: "BS-09860-48",
  oemRef: "0986048180",
  brand: "BOSCH ORIGIN",
  name: "Heavy-Duty 14V 150A Alternator with Freewheel Pulley",
  price: 215.0,
  originalPrice: 265.0,
  discountPercent: 19,
  condition: "refurbished",
  image: OEM_PARTS[6]?.image ?? SAMPLE_PART_NEW.image,
};

const SAMPLE_PART_USED_OOS: Part = {
  ...SAMPLE_PART_NEW,
  id: "sb-3",
  sku: "MM-71402-LD",
  oemRef: "63119481701",
  brand: "MAGNETI MARELLI",
  name: "High-Definition Adaptive Matrix LED Headlight Unit",
  price: 590.0,
  originalPrice: 590.0,
  discountPercent: 0,
  inStock: false,
  dispatchTime: "Restocking in 5 days",
  condition: "used",
  image: "",
};

const MOCK_CART_ITEMS: CartItem[] = [
  {
    listing_id: "sb-1",
    added_at: new Date().toISOString(),
    available: true,
    listing: {
      id: "sb-1",
      title: SAMPLE_PART_NEW.name,
      price_cents: 18900,
      currency: "EUR",
      condition: "new",
      cover_photo_url: SAMPLE_PART_NEW.image,
    },
  },
  {
    listing_id: "sb-2",
    added_at: new Date().toISOString(),
    available: true,
    listing: {
      id: "sb-2",
      title: SAMPLE_PART_REFURB.name,
      price_cents: 21500,
      currency: "EUR",
      condition: "refurbished",
      cover_photo_url: SAMPLE_PART_REFURB.image,
    },
  },
];

const MOCK_CART_UNAVAILABLE: CartItem[] = [
  ...MOCK_CART_ITEMS.slice(0, 1),
  {
    listing_id: "sb-3",
    added_at: new Date().toISOString(),
    available: false,
    listing: {
      id: "sb-3",
      title: SAMPLE_PART_USED_OOS.name,
      price_cents: 59000,
      currency: "EUR",
      condition: "used",
      cover_photo_url: null,
    },
  },
];

export function StorybookWorkbench() {
  const [activeStory, setActiveStory] = useState<StoryId>("part-card");
  const [darkMode, setDarkMode] = useState(false);
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [logs, setLogs] = useState<LogEntry[]>([]);

  // Interactive PartCard playground controls
  const [cardViewMode, setCardViewMode] = useState<"grid" | "list">("grid");
  const [cardWishlisted, setCardWishlisted] = useState(false);
  const [cardCompared, setCardCompared] = useState(false);
  const [cardInStock, setCardInStock] = useState(true);
  const [cardCondition, setCardCondition] = useState<"new" | "refurbished" | "used">("new");
  const [cardDiscount, setCardDiscount] = useState(20);

  // Overlays state
  const [cartOpen, setCartOpen] = useState(false);
  const [cartPreset, setCartPreset] = useState<"empty" | "guest" | "auth" | "unavailable">("auth");
  const [authOpen, setAuthOpen] = useState(false);
  const [detailSku, setDetailSku] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    return () => {
      document.documentElement.classList.remove("dark");
    };
  }, [darkMode]);

  function logAction(event: string, detail: string) {
    setLogs((prev) => [
      {
        id: Date.now() + Math.random(),
        time: new Date().toLocaleTimeString(),
        event,
        detail,
      },
      ...prev.slice(0, 19),
    ]);
  }

  const viewportWidthClass =
    viewport === "mobile"
      ? "max-w-[390px]"
      : viewport === "tablet"
        ? "max-w-[768px]"
        : "max-w-full";

  const interactivePart: Part = {
    ...SAMPLE_PART_NEW,
    condition: cardCondition,
    inStock: cardInStock,
    discountPercent: cardDiscount,
    originalPrice:
      cardDiscount > 0
        ? Math.round((SAMPLE_PART_NEW.price / (1 - cardDiscount / 100)) * 100) / 100
        : SAMPLE_PART_NEW.price,
  };

  const activeCartItems =
    cartPreset === "empty"
      ? []
      : cartPreset === "unavailable"
        ? MOCK_CART_UNAVAILABLE
        : MOCK_CART_ITEMS;

  const activeCartTotal = activeCartItems.reduce(
    (sum, item) => sum + (item.listing?.price_cents ?? 0),
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#022457]">
      {/* Top Dev Toolbar */}
      <header className="sticky top-0 z-40 h-14 bg-[#011B43] text-white border-b border-slate-700/80 px-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="px-2 py-0.5 rounded bg-[#8270F5] text-white font-label-caps text-[10px] font-bold uppercase tracking-wider">
            DEV ONLY
          </span>
          <h1 className="font-headline-sm text-sm sm:text-base font-bold tracking-tight">
            Thriio Parts — Component Storybook
          </h1>
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white transition-colors ml-2"
          >
            <span className="material-symbols-outlined text-[15px]">arrow_back</span>
            Storefront
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {/* Viewport Switcher */}
          <div className="hidden md:flex items-center bg-slate-800/80 rounded-lg border border-slate-700 p-0.5 text-xs">
            {(["desktop", "tablet", "mobile"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewport(mode)}
                className={`px-2.5 py-1 rounded-md font-label-caps text-[10px] uppercase cursor-pointer transition-colors ${
                  viewport === mode
                    ? "bg-[#8270F5] text-white font-semibold"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-label-caps cursor-pointer transition-colors"
          >
            <span className="material-symbols-outlined text-[15px] text-[#11B7A3]">
              {darkMode ? "light_mode" : "dark_mode"}
            </span>
            {darkMode ? "Light" : "Dark"}
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Sidebar Story Tree */}
        <aside className="w-full lg:w-64 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-4 space-y-5">
          {(["Foundation", "Catalog", "Overlays"] as const).map((group) => (
            <div key={group}>
              <div className="font-label-caps text-[10px] uppercase tracking-widest text-slate-400 font-semibold px-2 mb-1.5">
                {group}
              </div>
              <div className="space-y-1">
                {STORIES.filter((s) => s.group === group).map((story) => (
                  <button
                    key={story.id}
                    type="button"
                    onClick={() => setActiveStory(story.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer text-left ${
                      activeStory === story.id
                        ? "bg-[#8270F5] text-white font-semibold shadow-sm"
                        : "text-slate-600 hover:bg-slate-100 hover:text-[#022457]"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {story.icon}
                    </span>
                    <span>{story.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </aside>

        {/* Main Canvas + Action Logger */}
        <main className="flex-1 flex flex-col min-w-0">
          <div className="flex-1 p-5 sm:p-8 overflow-y-auto">
            <div
              className={`mx-auto transition-all duration-200 ${viewportWidthClass}`}
            >
              {/* STORY: TOKENS */}
              {activeStory === "tokens" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="font-headline-lg text-2xl font-bold">
                      Colors &amp; Typography
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Core Thriio Parts palette and loaded font families.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { name: "Primary Violet", hex: "#8270F5" },
                      { name: "Teal Accent", hex: "#11B7A3" },
                      { name: "Chassis Dark", hex: "#022457" },
                      { name: "Chassis Navy", hex: "#062B66" },
                      { name: "Surface", hex: "#F8FAFC" },
                      { name: "Surface Low", hex: "#F1F5F9" },
                      { name: "Slate Muted", hex: "#64748B" },
                      { name: "Dark Canvas", hex: "#09090B" },
                    ].map((swatch) => (
                      <div
                        key={swatch.name}
                        className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm"
                      >
                        <div
                          className="h-14 rounded-lg border border-slate-200/70 mb-2.5"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <div className="text-xs font-bold">{swatch.name}</div>
                        <div className="font-label-caps text-[11px] text-slate-500">
                          {swatch.hex}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                    <div>
                      <span className="font-label-caps text-[10px] uppercase text-slate-400">
                        Hero Display — Poppins
                      </span>
                      <p className="font-display-hero text-3xl sm:text-4xl font-bold mt-1">
                        The Right Parts.{" "}
                        <span className="text-[#8270F5]">For Every Journey.</span>
                      </p>
                    </div>
                    <div>
                      <span className="font-label-caps text-[10px] uppercase text-slate-400">
                        Section Headline — Plus Jakarta Sans
                      </span>
                      <p className="font-headline-lg text-2xl font-bold mt-1">
                        Top-Rated Genuine OEM Parts
                      </p>
                    </div>
                    <div>
                      <span className="font-label-caps text-[10px] uppercase text-slate-400">
                        Body Copy — DM Sans
                      </span>
                      <p className="text-sm text-slate-600 mt-1">
                        Genuine OEM and certified aftermarket replacement parts for all vehicle marques.
                      </p>
                    </div>
                    <div>
                      <span className="font-label-caps text-[10px] uppercase text-slate-400">
                        Technical Labels — JetBrains Mono
                      </span>
                      <p className="font-label-caps text-xs uppercase tracking-wider text-[#8270F5] mt-1">
                        SKU: BR-99824-FR • OEM REF: 34116860017
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* STORY: BUTTONS, BADGES & SKELETONS */}
              {activeStory === "buttons" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="font-headline-lg text-2xl font-bold">
                      Buttons, Badges &amp; Loading Skeletons
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Solid brand buttons, condition badges, and shimmer placeholders.
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
                    <div className="flex flex-wrap items-center gap-4">
                      <button
                        type="button"
                        onClick={() => logAction("Button", "Primary Solid Button clicked")}
                        className="liquid-glass-btn-primary h-11 px-5 text-xs font-label-caps uppercase tracking-wider font-semibold text-white cursor-pointer"
                      >
                        Primary Solid Button
                      </button>
                      <button
                        type="button"
                        onClick={() => logAction("Button", "Secondary Solid Button clicked")}
                        className="liquid-glass-btn h-11 px-5 text-xs font-label-caps uppercase tracking-wider text-white cursor-pointer"
                      >
                        Secondary Solid Button
                      </button>
                      <button
                        type="button"
                        onClick={() => logAction("Button", "Solid Brand CTA clicked")}
                        className="h-11 px-5 rounded-lg bg-[#8270F5] hover:bg-[#6D5AE6] text-white text-xs font-label-caps uppercase tracking-wider font-semibold cursor-pointer transition-colors"
                      >
                        Solid Brand CTA
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
                      <span className="px-2.5 py-1 rounded border text-[11px] font-label-caps uppercase bg-emerald-50 text-emerald-700 border-emerald-200">
                        New
                      </span>
                      <span className="px-2.5 py-1 rounded border text-[11px] font-label-caps uppercase bg-blue-50 text-blue-700 border-blue-200">
                        Refurbished
                      </span>
                      <span className="px-2.5 py-1 rounded border text-[11px] font-label-caps uppercase bg-amber-50 text-amber-700 border-amber-200">
                        Used
                      </span>
                      <span className="px-2.5 py-1 rounded text-[11px] font-label-caps uppercase bg-[#8270F5] text-white font-bold">
                        -20%
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="border border-slate-200 rounded-xl p-4 space-y-3"
                        >
                          <div className="h-32 rounded-lg skeleton-shimmer" />
                          <div className="h-4 w-3/4 rounded skeleton-shimmer" />
                          <div className="h-3 w-1/2 rounded skeleton-shimmer" />
                          <div className="h-9 w-full rounded-lg skeleton-shimmer" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* STORY: HERO SURFACE */}
              {activeStory === "hero-surface" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-headline-lg text-2xl font-bold">
                      Hero Engineering Grid Surface
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Isolated preview of the light-theme engineering grid + brand glows.
                    </p>
                  </div>
                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 min-h-[340px] flex items-center justify-center p-8 bg-gradient-to-b from-[#F4F6FF] via-[#F8FAFC] to-[#FFFFFF]">
                    <div className="absolute inset-0 hero-engineering-grid" />
                    <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-[#8270F5]/20 blur-3xl" />
                    <div className="absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-[#11B7A3]/18 blur-3xl" />
                    <div className="relative z-10 text-center max-w-2xl">
                      <h3 className="font-display-hero text-3xl sm:text-5xl font-bold text-[#022457]">
                        The Right Parts.{" "}
                        <span className="text-[#8270F5]">For Every Journey.</span>
                      </h3>
                      <p className="text-sm text-[#334155] mt-3">
                        Precision engineering grid with violet &amp; teal ambient glows.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* STORY: PART CARD */}
              {activeStory === "part-card" && (
                <div className="space-y-8">
                  <div>
                    <h2 className="font-headline-lg text-2xl font-bold">
                      PartCard — Interactive Controls &amp; State Matrix
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Toggle props live below or inspect all condition / stock / layout states.
                    </p>
                  </div>

                  {/* Interactive Controls */}
                  <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-4 text-xs">
                    <label className="flex items-center gap-2 font-label-caps">
                      View:
                      <select
                        value={cardViewMode}
                        onChange={(e) => setCardViewMode(e.target.value as "grid" | "list")}
                        className="border border-slate-300 rounded px-2 py-1 bg-white"
                      >
                        <option value="grid">Grid</option>
                        <option value="list">List</option>
                      </select>
                    </label>

                    <label className="flex items-center gap-2 font-label-caps">
                      Condition:
                      <select
                        value={cardCondition}
                        onChange={(e) =>
                          setCardCondition(e.target.value as "new" | "refurbished" | "used")
                        }
                        className="border border-slate-300 rounded px-2 py-1 bg-white"
                      >
                        <option value="new">New</option>
                        <option value="refurbished">Refurbished</option>
                        <option value="used">Used</option>
                      </select>
                    </label>

                    <label className="flex items-center gap-2 font-label-caps">
                      Discount %:
                      <input
                        type="number"
                        min={0}
                        max={60}
                        value={cardDiscount}
                        onChange={(e) => setCardDiscount(Number(e.target.value) || 0)}
                        className="w-16 border border-slate-300 rounded px-2 py-1"
                      />
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cardInStock}
                        onChange={(e) => setCardInStock(e.target.checked)}
                      />
                      In Stock
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cardWishlisted}
                        onChange={(e) => setCardWishlisted(e.target.checked)}
                      />
                      Wishlisted
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cardCompared}
                        onChange={(e) => setCardCompared(e.target.checked)}
                      />
                      Compared
                    </label>
                  </div>

                  {/* Interactive Playground Card */}
                  <div className={cardViewMode === "grid" ? "max-w-sm" : "w-full"}>
                    <PartCard
                      part={interactivePart}
                      viewMode={cardViewMode}
                      isWishlisted={cardWishlisted}
                      isCompared={cardCompared}
                      onToggleWishlist={(id) => {
                        setCardWishlisted((w) => !w);
                        logAction("PartCard.onToggleWishlist", id);
                      }}
                      onToggleCompare={(p) => {
                        setCardCompared((c) => !c);
                        logAction("PartCard.onToggleCompare", p.sku);
                      }}
                      onQuickView={(id) => {
                        setDetailSku(id);
                        logAction("PartCard.onQuickView", id);
                      }}
                      onAddToCart={(p) => logAction("PartCard.onAddToCart", `${p.sku} (€${p.price})`)}
                    />
                  </div>

                  {/* All Static States Side by Side */}
                  <div>
                    <h3 className="font-headline-sm text-sm uppercase tracking-wider text-slate-500 font-bold mb-3">
                      All Preset States (Grid)
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      <PartCard
                        part={SAMPLE_PART_NEW}
                        viewMode="grid"
                        isWishlisted={false}
                        isCompared={false}
                        onToggleWishlist={(id) => logAction("Wishlist", id)}
                        onToggleCompare={(p) => logAction("Compare", p.sku)}
                        onQuickView={(id) => setDetailSku(id)}
                        onAddToCart={(p) => logAction("AddToCart", p.sku)}
                      />
                      <PartCard
                        part={SAMPLE_PART_REFURB}
                        viewMode="grid"
                        isWishlisted={true}
                        isCompared={true}
                        onToggleWishlist={(id) => logAction("Wishlist", id)}
                        onToggleCompare={(p) => logAction("Compare", p.sku)}
                        onQuickView={(id) => setDetailSku(id)}
                        onAddToCart={(p) => logAction("AddToCart", p.sku)}
                      />
                      <PartCard
                        part={SAMPLE_PART_USED_OOS}
                        viewMode="grid"
                        isWishlisted={false}
                        isCompared={false}
                        onToggleWishlist={(id) => logAction("Wishlist", id)}
                        onToggleCompare={(p) => logAction("Compare", p.sku)}
                        onQuickView={(id) => setDetailSku(id)}
                        onAddToCart={(p) => logAction("AddToCart", p.sku)}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STORY: PART IMAGE */}
              {activeStory === "part-image" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-headline-lg text-2xl font-bold">
                      PartImage — Loaded &amp; Fallback States
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    {[
                      { label: "Valid Studio Image", src: SAMPLE_PART_NEW.image },
                      { label: "Empty URL Fallback", src: "" },
                      { label: "Broken URL Fallback", src: "https://invalid.local/missing.png" },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
                      >
                        <div className="h-40 bg-[#F8FAFC] rounded-lg border border-slate-100 flex items-center justify-center p-4">
                          <PartImage src={item.src} alt={item.label} />
                        </div>
                        <div className="font-label-caps text-xs font-semibold">
                          {item.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STORY: CART DRAWER */}
              {activeStory === "cart-drawer" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-headline-lg text-2xl font-bold">
                      CartDrawer — All States
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      Launch the slide-over drawer in any preset state.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {(
                      [
                        { id: "empty", label: "Empty Cart" },
                        { id: "guest", label: "Populated (Guest — Sign In)" },
                        { id: "auth", label: "Populated (Authenticated Checkout)" },
                        { id: "unavailable", label: "With Unavailable Item" },
                      ] as const
                    ).map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setCartPreset(preset.id);
                          setCartOpen(true);
                          logAction("CartDrawer", `Opened preset: ${preset.label}`);
                        }}
                        className="h-10 px-4 rounded-lg bg-[#8270F5] hover:bg-[#6D5AE6] text-white font-label-caps text-xs uppercase tracking-wider font-semibold cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STORY: AUTH MODAL */}
              {activeStory === "auth-modal" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-headline-lg text-2xl font-bold">
                      AuthModal — Sign In / Register
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthOpen(true);
                      logAction("AuthModal", "Opened");
                    }}
                    className="h-10 px-5 rounded-lg bg-[#8270F5] hover:bg-[#6D5AE6] text-white font-label-caps text-xs uppercase tracking-wider font-semibold cursor-pointer"
                  >
                    Open AuthModal
                  </button>
                </div>
              )}

              {/* STORY: PART DETAIL MODAL */}
              {activeStory === "part-detail-modal" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-headline-lg text-2xl font-bold">
                      PartDetailModal — Live API &amp; Error States
                    </h2>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setDetailSku(SAMPLE_PART_NEW.sku);
                        logAction("PartDetailModal", `Opened SKU: ${SAMPLE_PART_NEW.sku}`);
                      }}
                      className="h-10 px-4 rounded-lg bg-[#8270F5] hover:bg-[#6D5AE6] text-white font-label-caps text-xs uppercase tracking-wider font-semibold cursor-pointer"
                    >
                      Open Valid Part ({SAMPLE_PART_NEW.sku})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDetailSku("INVALID-SKU-404");
                        logAction("PartDetailModal", "Opened 404 Error State");
                      }}
                      className="h-10 px-4 rounded-lg bg-slate-700 hover:bg-slate-800 text-white font-label-caps text-xs uppercase tracking-wider font-semibold cursor-pointer"
                    >
                      Open 404 Error State
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Action Event Log */}
          <div className="h-36 bg-[#011B43] text-slate-200 border-t border-slate-700/80 px-4 py-2.5 flex flex-col">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-label-caps text-[10px] uppercase tracking-wider text-[#11B7A3] font-bold">
                Action Event Log ({logs.length})
              </span>
              {logs.length > 0 && (
                <button
                  type="button"
                  onClick={() => setLogs([])}
                  className="font-label-caps text-[10px] text-slate-400 hover:text-white cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="flex-1 overflow-y-auto space-y-1 font-label-caps text-[11px]">
              {logs.length === 0 ? (
                <div className="text-slate-400">
                  Interact with any component to inspect callback events here...
                </div>
              ) : (
                logs.map((entry) => (
                  <div key={entry.id} className="flex items-center gap-3">
                    <span className="text-slate-500">{entry.time}</span>
                    <span className="text-[#8270F5] font-semibold">
                      {entry.event}
                    </span>
                    <span className="text-slate-300 truncate">{entry.detail}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Overlays mounted for testing */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={activeCartItems}
        totalCents={activeCartTotal}
        currency="EUR"
        isAuthenticated={cartPreset === "auth" || cartPreset === "unavailable"}
        onRequireAuth={() => {
          setCartOpen(false);
          setAuthOpen(true);
          logAction("CartDrawer.onRequireAuth", "Switched to AuthModal");
        }}
        onRemoveItem={async (id) => {
          logAction("CartDrawer.onRemoveItem", id);
        }}
        onCheckoutSuccess={async () => {
          logAction("CartDrawer.onCheckoutSuccess", "Order placed");
        }}
      />

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={(user) =>
          logAction("AuthModal.onAuthenticated", user.email)
        }
      />

      {detailSku && (
        <PartDetailModal
          key={detailSku}
          sku={detailSku}
          onClose={() => setDetailSku(null)}
          onAddToCart={(part) =>
            logAction("PartDetailModal.onAddToCart", part.sku)
          }
        />
      )}
    </div>
  );
}
