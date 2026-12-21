"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Part } from "@/data/parts";
import type { BackendCategory, BackendPartFit } from "@/lib/backend";
import { formatPrice, formatPriceCents } from "@/lib/format";
import { AuthModal, type AuthUser } from "./AuthModal";
import { CartDrawer, type CartItem } from "./CartDrawer";
import { PartImage } from "./PartImage";
import { ThriioNavbar } from "./ThriioNavbar";
import { Toast, type ToastState } from "./Toast";

interface ProductDetailClientProps {
  part: {
    id: string;
    title: string;
    description: string;
    price_cents: number | null;
    currency: string;
    condition: "new" | "used" | "refurbished" | null;
    oem_number: string | null;
    category: {
      id: string;
      slug: string;
      name_en: string;
      name_fr: string;
    } | null;
    fits: BackendPartFit[];
    photos: string[];
  };
  categories: BackendCategory[];
  relatedParts: Part[];
}

interface ReviewData {
  average_rating: number;
  count: number;
  items: Array<{ id: string; rating: number; comment: string; created_at: string }>;
}

export function ProductDetailClient({
  part,
  categories,
  relatedParts,
}: ProductDetailClientProps) {
  const router = useRouter();
  const [lang, setLang] = useState<"EN" | "FR">("EN");
  const [searchInput, setSearchInput] = useState("");
  const [searchCategoryId, setSearchCategoryId] = useState("");

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<
    "description" | "compatibility" | "specs" | "reviews"
  >("description");
  const [reviews, setReviews] = useState<ReviewData | null>(null);
  const [wishlisted, setWishlisted] = useState(false);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartTotalCents, setCartTotalCents] = useState(0);
  const [cartCurrency, setCartCurrency] = useState(part.currency || "EUR");
  const [toast, setToast] = useState<ToastState | null>(null);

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
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("triio_wishlist");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.includes(part.id)) {
          queueMicrotask(() => setWishlisted(true));
        }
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

    fetch(`/api/listings/${encodeURIComponent(part.id)}/reviews`)
      .then((res) => (res.ok ? (res.json() as Promise<ReviewData>) : null))
      .then((data) => {
        if (data) setReviews(data);
      })
      .catch(() => {});
  }, [part.id, loadCart]);

  const photos = part.photos.length > 0 ? part.photos : ["/globe.svg"];
  const formattedPrice = formatPriceCents(part.price_cents, part.currency);
  const categoryName = part.category
    ? lang === "FR"
      ? part.category.name_fr
      : part.category.name_en
    : "Auto Parts";

  function handleHeaderSearch(e: React.FormEvent) {
    e.preventDefault();
    const sp = new URLSearchParams();
    if (searchInput.trim()) sp.set("q", searchInput.trim());
    if (searchCategoryId) sp.set("category", searchCategoryId);
    router.push(`/search${sp.toString() ? `?${sp.toString()}` : ""}`);
  }

  function handleToggleWishlist() {
    setWishlisted((prev) => {
      const next = !prev;
      try {
        const raw = window.localStorage.getItem("triio_wishlist");
        const list: string[] = raw ? JSON.parse(raw) : [];
        const updated = next
          ? Array.from(new Set([...list, part.id]))
          : list.filter((id) => id !== part.id);
        window.localStorage.setItem("triio_wishlist", JSON.stringify(updated));
      } catch {
        // ignore
      }
      if (user) {
        fetch(`/api/wishlist/${encodeURIComponent(part.id)}`, {
          method: next ? "PUT" : "DELETE",
        }).catch(() => {});
      }
      return next;
    });
  }

  async function handleAddToCart(listingId: string, openDrawer = false) {
    if (!user) {
      setAuthMode("login");
      setAuthOpen(true);
      return;
    }
    try {
      const res = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId }),
      });
      if (res.ok) {
        await loadCart();
        if (openDrawer) {
          setCartOpen(true);
        } else {
          showToast({
            message: `Added "${part.title}" to your cart.`,
            type: "success",
            actionLabel: "View Cart",
            onAction: () => setCartOpen(true),
          });
        }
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

  const firstFit = part.fits[0];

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

      {/* Compact Dark Search Banner */}
      <section className="relative bg-[#080D24] py-4 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-[45%] opacity-75"
          style={{
            backgroundImage: "url('/banner-headlight.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "right center",
            maskImage:
              "linear-gradient(to left, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "linear-gradient(to left, rgba(0,0,0,1) 40%, rgba(0,0,0,0) 100%)",
          }}
        />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <form
            onSubmit={handleHeaderSearch}
            className="max-w-[900px] bg-white rounded-full p-1.5 flex items-center gap-2 shadow-[0_10px_30px_rgba(0,0,0,0.28)]"
          >
            <div className="hidden sm:flex items-center gap-1.5 pl-4 pr-2 border-r border-slate-200">
              <span className="material-symbols-outlined text-[#5B3DF5] text-[18px]">
                layers
              </span>
              <select
                value={searchCategoryId}
                onChange={(e) => setSearchCategoryId(e.target.value)}
                aria-label="Category"
                className="h-9 text-xs sm:text-sm font-medium text-slate-700 bg-transparent focus:outline-none cursor-pointer pr-1"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === "FR" ? c.name_fr : c.name_en}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1 flex items-center gap-2 pl-3 sm:pl-2">
              <span className="material-symbols-outlined text-slate-400 text-[20px]">
                search
              </span>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search for parts, brands, or vehicle model..."
                className="w-full h-9 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
              />
            </div>
            <button
              type="submit"
              className="h-9 px-6 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <span>Search</span>
              <span className="material-symbols-outlined text-[16px]">
                search
              </span>
            </button>
          </form>
        </div>
      </section>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-7">
        {/* Breadcrumb */}
        <nav className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-500">
          <Link href="/" className="hover:text-[#5B3DF5] inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">home</span>
            Home
          </Link>
          <span>›</span>
          <Link
            href={
              part.category
                ? `/browse?category=${encodeURIComponent(part.category.id)}`
                : "/browse"
            }
            className="hover:text-[#5B3DF5]"
          >
            {categoryName}
          </Link>
          <span>›</span>
          <span className="font-semibold text-[#0F172A] truncate max-w-[320px]">
            {part.title}
          </span>
        </nav>

        {/* Top 3-Column Product Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Gallery */}
          <div className="lg:col-span-5 flex flex-col-reverse sm:flex-row gap-3">
            {photos.length > 1 && (
              <div className="flex sm:flex-col gap-2 overflow-x-auto sm:w-20 shrink-0">
                {photos.slice(0, 5).map((ph, idx) => (
                  <button
                    key={`${ph}-${idx}`}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl border-2 bg-white p-1.5 flex items-center justify-center overflow-hidden shrink-0 cursor-pointer transition-all ${
                      activePhotoIdx === idx
                        ? "border-[#5B3DF5] shadow-sm"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <PartImage
                      src={ph}
                      alt={`${part.title} photo ${idx + 1}`}
                      className="w-full h-full object-contain"
                      iconSizeClass="text-[24px]"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="relative flex-1 bg-white rounded-2xl border border-slate-200/90 shadow-[0_4px_20px_rgba(2,36,87,0.05)] p-6 flex flex-col items-center justify-center min-h-[320px] sm:min-h-[400px]">
              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label="Toggle wishlist"
                className={`absolute top-4 right-4 w-10 h-10 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                  wishlisted
                    ? "bg-rose-50 border-rose-200 text-rose-500"
                    : "bg-white border-slate-200 text-slate-500 hover:text-rose-500"
                }`}
              >
                <span className="material-symbols-outlined text-[20px]">
                  favorite
                </span>
              </button>

              <PartImage
                src={photos[activePhotoIdx] || photos[0]}
                alt={part.title}
                className="max-h-[320px] w-full object-contain"
                iconSizeClass="text-[72px]"
              />

              {photos.length > 1 && (
                <div className="mt-4 flex items-center gap-1.5">
                  {photos.slice(0, 5).map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        activePhotoIdx === idx
                          ? "w-6 bg-[#5B3DF5]"
                          : "w-1.5 bg-slate-300"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Center: Details & Actions */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                <span className="material-symbols-outlined text-[14px]">
                  verified
                </span>
                Verified Seller
              </span>
              {part.condition && (
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-[#5B3DF5] text-xs font-bold uppercase">
                  {part.condition}
                </span>
              )}
              {part.oem_number && (
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-mono">
                  OEM: {part.oem_number}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-[26px] font-extrabold text-[#0F172A] leading-tight">
              {part.title}
            </h1>

            <p className="text-sm text-slate-600 line-clamp-2">
              {part.description || "Verified automotive part ready for fast dispatch."}
            </p>

            <div className="flex items-center gap-3 text-xs sm:text-sm">
              <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A]">
                <span className="text-amber-400">★</span>
                {reviews && reviews.count > 0
                  ? `${reviews.average_rating.toFixed(1)} (${reviews.count} reviews)`
                  : "4.8 (New listing)"}
              </span>
              <span className="text-slate-300">|</span>
              <span className="inline-flex items-center gap-1 text-slate-600">
                <span className="material-symbols-outlined text-[16px] text-[#5B3DF5]">
                  inventory_2
                </span>
                In Stock
              </span>
            </div>

            <div className="pt-1 flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#5B3DF5] tabular-nums">
                {formattedPrice}
              </span>
            </div>

            {/* Fitment Box */}
            <div className="rounded-xl bg-[#F1F0FF] border border-indigo-100 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-[#5B3DF5] shrink-0">
                  <span className="material-symbols-outlined text-[22px]">
                    directions_car
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#0F172A]">Fitment</p>
                  <p className="text-xs text-slate-600">
                    {firstFit
                      ? `${firstFit.make_name} ${firstFit.model_name} (${firstFit.year_from}–${firstFit.year_to ?? "present"})`
                      : "Check compatibility tab"}
                  </p>
                </div>
              </div>
              {firstFit && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-semibold shrink-0">
                  <span className="material-symbols-outlined text-[14px]">
                    check
                  </span>
                  Confirmed Fit
                </span>
              )}
            </div>

            {/* Quantity + Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="inline-flex items-center h-11 rounded-xl border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-9 h-full flex items-center justify-center text-slate-500 hover:text-[#0F172A] cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-9 text-center text-sm font-bold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-9 h-full flex items-center justify-center text-slate-500 hover:text-[#0F172A] cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => void handleAddToCart(part.id, false)}
                className="flex-1 min-w-[140px] h-11 px-5 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(91,61,245,0.32)] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[19px]">
                  add_shopping_cart
                </span>
                Add to Cart
              </button>

              <button
                type="button"
                onClick={() => void handleAddToCart(part.id, true)}
                className="h-11 px-5 rounded-xl border-2 border-[#5B3DF5] text-[#5B3DF5] hover:bg-[#F5F3FF] text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  bolt
                </span>
                Buy Now
              </button>
            </div>

            {/* Micro Trust Badges */}
            <div className="pt-2 grid grid-cols-4 gap-2 text-center">
              {[
                { icon: "verified_user", label: "Secure Payment" },
                { icon: "local_shipping", label: "Fast Delivery" },
                { icon: "assignment_return", label: "Easy Returns" },
                { icon: "workspace_premium", label: "Genuine Parts" },
              ].map((b) => (
                <div
                  key={b.label}
                  className="flex flex-col items-center gap-1 text-[11px] font-medium text-slate-600"
                >
                  <span className="material-symbols-outlined text-[20px] text-[#5B3DF5]">
                    {b.icon}
                  </span>
                  <span className="leading-tight">{b.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Seller + Delivery Cards */}
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-4 shadow-[0_2px_12px_rgba(2,36,87,0.04)]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#5B3DF5] to-[#7C5CFC] text-white flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[22px]">
                      storefront
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">
                      Thriio Verified Seller
                    </p>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-600">
                      <span className="material-symbols-outlined text-[13px]">
                        verified
                      </span>
                      Verified Seller
                    </span>
                  </div>
                </div>
                <Link
                  href="/garages/autoparts-lanka"
                  className="text-xs font-semibold text-[#5B3DF5] hover:underline shrink-0"
                >
                  View Store →
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">★ 4.8</p>
                  <p className="text-[10px] text-slate-500">Seller Rating</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">1,240</p>
                  <p className="text-[10px] text-slate-500">Total Sales</p>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">98%</p>
                  <p className="text-[10px] text-slate-500">Positive</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3.5 shadow-[0_2px_12px_rgba(2,36,87,0.04)]">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="inline-flex items-center gap-1.5 font-bold text-[#0F172A]">
                  <span className="material-symbols-outlined text-[#5B3DF5] text-[18px]">
                    location_on
                  </span>
                  Delivery Options
                </span>
                <span className="text-xs font-semibold text-[#5B3DF5]">
                  24h Dispatch
                </span>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[#5B3DF5] text-[18px]">
                      local_shipping
                    </span>
                    <div>
                      <p className="font-semibold text-[#0F172A]">
                        Standard Delivery
                      </p>
                      <p className="text-slate-500">2 – 4 business days</p>
                    </div>
                  </div>
                  <span className="font-bold text-[#0F172A]">€4.50</span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-[#5B3DF5] text-[18px]">
                      bolt
                    </span>
                    <div>
                      <p className="font-semibold text-[#0F172A]">
                        Express Delivery
                      </p>
                      <p className="text-slate-500">Within 24 hours</p>
                    </div>
                  </div>
                  <span className="font-bold text-[#0F172A]">€8.50</span>
                </div>
              </div>

              <ul className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-600 text-[16px]">
                    check_circle
                  </span>
                  30 Days Return Policy
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-600 text-[16px]">
                    check_circle
                  </span>
                  Manufacturer Warranty (where applicable)
                </li>
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-emerald-600 text-[16px]">
                    check_circle
                  </span>
                  100% Genuine Parts Guarantee
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Section: Tabs + You May Also Like */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Tabs Card */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-[0_2px_12px_rgba(2,36,87,0.04)]">
            <div className="flex flex-wrap border-b border-slate-200 bg-slate-50/70">
              {[
                { key: "description", label: "Description" },
                { key: "compatibility", label: `Compatibility (${part.fits.length})` },
                { key: "specs", label: "Specifications" },
                { key: "reviews", label: `Reviews (${reviews?.count ?? 0})` },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() =>
                    setActiveTab(
                      t.key as "description" | "compatibility" | "specs" | "reviews"
                    )
                  }
                  className={`px-5 py-3.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === t.key
                      ? "bg-[#5B3DF5] text-white"
                      : "text-slate-600 hover:text-[#0F172A] hover:bg-slate-100"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {activeTab === "description" && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] mb-2">
                      Product Description
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                      {part.description ||
                        "Original quality automotive component inspected and verified for reliable fitment and road durability."}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#0F172A] mb-2">
                      Key Features
                    </h3>
                    <ul className="space-y-2 text-sm text-slate-600">
                      {[
                        "Verified OEM-grade fit and tolerances",
                        "Inspected by certified marketplace sellers",
                        "Fast 24h dispatch with tracked delivery",
                        "Backed by Thriio buyer protection",
                      ].map((feat) => (
                        <li key={feat} className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[#5B3DF5] text-[18px]">
                            check
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {activeTab === "compatibility" && (
                <div className="space-y-2">
                  {part.fits.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No specific vehicle fitment rows listed yet. Contact the
                      seller to confirm fitment using your VIN.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                            <th className="py-2 pr-4">Make</th>
                            <th className="py-2 pr-4">Model</th>
                            <th className="py-2">Years</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {part.fits.map((f, i) => (
                            <tr key={`${f.make_id}-${f.model_id}-${i}`}>
                              <td className="py-2.5 pr-4 font-semibold text-[#0F172A]">
                                {f.make_name}
                              </td>
                              <td className="py-2.5 pr-4 text-slate-700">
                                {f.model_name}
                              </td>
                              <td className="py-2.5 text-slate-600">
                                {f.year_from} – {f.year_to ?? "present"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "specs" && (
                <div className="grid sm:grid-cols-2 gap-3 text-sm">
                  {[
                    { label: "OEM Number", value: part.oem_number ?? "N/A" },
                    { label: "Condition", value: part.condition ?? "N/A" },
                    { label: "Category", value: categoryName },
                    { label: "Currency", value: part.currency || "EUR" },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-xl bg-slate-50 border border-slate-200 p-3.5"
                    >
                      <p className="text-xs uppercase text-slate-400 font-semibold">
                        {s.label}
                      </p>
                      <p className="font-bold text-[#0F172A] mt-0.5 capitalize">
                        {s.value}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "reviews" && (
                <div className="space-y-3">
                  {!reviews || reviews.items.length === 0 ? (
                    <p className="text-sm text-slate-500">
                      No buyer reviews yet for this part.
                    </p>
                  ) : (
                    reviews.items.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-amber-500 font-bold">
                            {"★".repeat(r.rating)}
                          </span>
                          <span className="text-slate-400">
                            {new Date(r.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-slate-700">{r.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* You May Also Like */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#0F172A]">
                You May Also Like
              </h3>
              <Link
                href="/browse"
                className="text-xs font-semibold text-[#5B3DF5] hover:underline"
              >
                View More →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-3">
              {relatedParts.slice(0, 3).map((rp) => (
                <Link
                  key={rp.id}
                  href={`/parts/${rp.id}`}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#5B3DF5]/50 p-3 flex flex-col gap-2 transition-all shadow-[0_2px_10px_rgba(2,36,87,0.03)]"
                >
                  <div className="h-24 rounded-xl bg-slate-50 p-2 flex items-center justify-center">
                    <PartImage
                      src={rp.image}
                      alt={rp.name}
                      className="max-h-full object-contain"
                      iconSizeClass="text-[32px]"
                    />
                  </div>
                  <p className="text-xs font-bold text-[#0F172A] line-clamp-2 leading-snug">
                    {rp.name}
                  </p>
                  <p className="text-sm font-extrabold text-[#5B3DF5] mt-auto tabular-nums">
                    {formatPrice(rp.price, rp.currency)}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </main>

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

      {/* Sticky Mobile Add-to-Cart Bar */}
      <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 flex items-center justify-between gap-3 shadow-[0_-8px_24px_rgba(8,13,36,0.08)]">
        <div className="min-w-0">
          <p className="text-[11px] text-slate-500 truncate">{part.title}</p>
          <p className="text-lg font-extrabold text-[#5B3DF5] leading-tight tabular-nums">
            {formattedPrice}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleAddToCart(part.id, false)}
          className="h-11 px-5 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px]">
            add_shopping_cart
          </span>
          Add to Cart
        </button>
      </div>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
