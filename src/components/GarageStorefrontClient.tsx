"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Part } from "@/data/parts";
import type { BackendCategory } from "@/lib/backend";
import { AuthModal, type AuthUser } from "./AuthModal";
import { CartDrawer, type CartItem } from "./CartDrawer";
import { CatalogCard } from "./CatalogCard";
import { ThriioNavbar } from "./ThriioNavbar";

const PartDetailModal = dynamic(
  () => import("./PartDetailModal").then((m) => m.PartDetailModal),
  { ssr: false }
);

interface GarageStorefrontClientProps {
  slug: string;
  parts: Part[];
  categories: BackendCategory[];
}

function formatGarageName(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

export function GarageStorefrontClient({
  slug,
  parts,
  categories,
}: GarageStorefrontClientProps) {
  const [lang, setLang] = useState<"EN" | "FR">("EN");
  const [activeTab, setActiveTab] = useState<
    "products" | "reviews" | "about" | "policies"
  >("products");
  const [searchInput, setSearchInput] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [following, setFollowing] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [quickViewSku, setQuickViewSku] = useState<string | null>(null);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartTotalCents, setCartTotalCents] = useState(0);
  const [cartCurrency, setCartCurrency] = useState("EUR");

  const garageName = formatGarageName(slug) || "AutoParts Specialist";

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

  const filteredParts = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    return parts.filter((p) => {
      if (selectedCategoryId && p.categoryId !== selectedCategoryId) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.oemRef.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [parts, searchInput, selectedCategoryId]);

  function handleShare() {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 1500);
  }

  async function handleAddToCart(part: Part) {
    if (!user) {
      setAuthMode("login");
      setAuthOpen(true);
      return;
    }
    const res = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: part.id }),
    });
    if (res.ok) {
      await loadCart();
      setCartOpen(true);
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

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500">
          <Link href="/" className="hover:text-[#5B3DF5] inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">home</span>
            Home
          </Link>
          <span>›</span>
          <Link href="/browse" className="hover:text-[#5B3DF5]">
            Garages
          </Link>
          <span>›</span>
          <span className="font-semibold text-[#0F172A]">{garageName}</span>
        </nav>

        {/* Garage Hero Banner */}
        <section className="relative rounded-2xl bg-[#080D24] text-white p-6 sm:p-8 overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-[55%] opacity-70"
            style={{
              backgroundImage: "url('/banner-headlight.jpg')",
              backgroundSize: "cover",
              backgroundPosition: "right center",
              maskImage:
                "linear-gradient(to left, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 100%)",
              WebkitMaskImage:
                "linear-gradient(to left, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 100%)",
            }}
          />

          <div className="relative flex items-center gap-5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white text-[#5B3DF5] flex items-center justify-center shadow-lg shrink-0">
              <span className="material-symbols-outlined text-[46px]">
                car_repair
              </span>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {garageName}
                </h1>
                <span className="material-symbols-outlined text-[#8270F5] text-[22px]">
                  verified
                </span>
              </div>
              <p className="text-sm text-slate-300">
                Automotive Parts Specialist
              </p>
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm pt-1">
                <span className="inline-flex items-center gap-1 font-semibold">
                  <span className="text-amber-400">★</span> 4.8 (1,240 reviews)
                </span>
                <span className="text-slate-500">|</span>
                <span className="text-slate-300">Joined Mar 2023</span>
              </div>
            </div>
          </div>

          <div className="relative flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setFollowing((v) => !v)}
              className={`h-10 px-5 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                following
                  ? "bg-[#5B3DF5] text-white"
                  : "bg-white text-[#0F172A] hover:bg-slate-100"
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">
                {following ? "favorite" : "favorite_border"}
              </span>
              {following ? "Following" : "Follow"}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="h-10 px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                share
              </span>
              {copiedShare ? "Copied!" : "Share"}
            </button>
          </div>
        </section>

        {/* Trust Strip */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { icon: "verified_user", title: "Verified Seller", sub: "Identity & business verified" },
            { icon: "inventory_2", title: "Genuine Parts", sub: "Original & quality assured" },
            { icon: "local_shipping", title: "Fast Dispatch", sub: "2 – 4 business days" },
            { icon: "assignment_return", title: "Easy Returns", sub: "Hassle-free process" },
          ].map((t) => (
            <div key={t.title} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F1F0FF] text-[#5B3DF5] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">
                  {t.icon}
                </span>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#0F172A]">
                  {t.title}
                </p>
                <p className="text-[11px] text-slate-500">{t.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* 2-Column Storefront Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Tabs & Products */}
          <div className="lg:col-span-9 space-y-5">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-1.5 flex flex-wrap gap-1">
              {[
                { key: "products", label: `Products (${parts.length})`, icon: "inventory_2" },
                { key: "reviews", label: "Reviews (1,240)", icon: "star" },
                { key: "about", label: "About Garage", icon: "info" },
                { key: "policies", label: "Policies", icon: "description" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() =>
                    setActiveTab(
                      t.key as "products" | "reviews" | "about" | "policies"
                    )
                  }
                  className={`flex-1 min-w-[120px] h-10 px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    activeTab === t.key
                      ? "bg-[#5B3DF5] text-white"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {t.icon}
                  </span>
                  {t.label}
                </button>
              ))}
            </div>

            {activeTab === "products" && (
              <>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 flex items-center gap-2 h-11 px-4 rounded-xl bg-white border border-slate-200">
                    <span className="material-symbols-outlined text-slate-400 text-[20px]">
                      search
                    </span>
                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Search products in this garage..."
                      className="flex-1 bg-transparent text-sm focus:outline-none"
                    />
                  </div>
                  <select
                    value={selectedCategoryId}
                    onChange={(e) => setSelectedCategoryId(e.target.value)}
                    aria-label="Filter category"
                    className="h-11 px-4 rounded-xl bg-white border border-slate-200 text-sm font-medium cursor-pointer"
                  >
                    <option value="">All Categories</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {lang === "FR" ? c.name_fr : c.name_en}
                      </option>
                    ))}
                  </select>
                </div>

                {filteredParts.length === 0 ? (
                  <div className="bg-white rounded-2xl border border-slate-200 py-14 text-center text-sm text-slate-500">
                    No matching products found in this garage.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                    {filteredParts.map((part) => (
                      <CatalogCard
                        key={part.id}
                        part={part}
                        viewMode="grid"
                        isWishlisted={wishlist.includes(part.id)}
                        onToggleWishlist={(id) =>
                          setWishlist((prev) =>
                            prev.includes(id)
                              ? prev.filter((x) => x !== id)
                              : [...prev, id]
                          )
                        }
                        onQuickView={(sku) => setQuickViewSku(sku)}
                        onAddToCart={(p) => void handleAddToCart(p)}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === "reviews" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <h3 className="text-lg font-extrabold text-[#0F172A]">
                  Customer Reviews
                </h3>
                {[
                  { name: "Kamal S.", rating: 5, text: "Fast dispatch and genuine OEM fitment. Recommended!" },
                  { name: "Niroshan P.", rating: 5, text: "Brake pads arrived well-packaged within 2 days." },
                  { name: "Suresh R.", rating: 4, text: "Good communication and fair pricing." },
                ].map((r) => (
                  <div
                    key={r.name}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0F172A]">{r.name}</span>
                      <span className="text-amber-500">{"★".repeat(r.rating)}</span>
                    </div>
                    <p className="text-sm text-slate-600">{r.text}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "about" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2">
                <h3 className="text-lg font-extrabold text-[#0F172A]">
                  About {garageName}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {garageName} is a verified automotive parts supplier on Thriio
                  specializing in OEM and high-grade replacement components for
                  Japanese and European passenger vehicles.
                </p>
              </div>
            )}

            {activeTab === "policies" && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 text-sm text-slate-600">
                <h3 className="text-lg font-extrabold text-[#0F172A]">
                  Shipping &amp; Return Policies
                </h3>
                <p>
                  <strong>Dispatch:</strong> Orders are dispatched within 24
                  business hours from our warehouse.
                </p>
                <p>
                  <strong>Returns:</strong> Unused parts in original packaging
                  can be returned within 7–30 days for a refund or exchange.
                </p>
              </div>
            )}
          </div>

          {/* Right Sidebar: Info & Performance */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3.5">
              <h3 className="text-sm font-extrabold text-[#0F172A] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#5B3DF5] text-[18px]">
                  location_on
                </span>
                Garage Information
              </h3>
              <ul className="space-y-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px] text-slate-400">
                    place
                  </span>
                  <span>No. 125, Kandy Road, Jaffna</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px] text-emerald-600">
                    schedule
                  </span>
                  <span>
                    <strong className="text-emerald-600">Open Now</strong>{" "}
                    (Mon–Sat, 9:00 AM – 6:00 PM)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px] text-slate-400">
                    call
                  </span>
                  <span>+94 77 123 4567</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px] text-slate-400">
                    mail
                  </span>
                  <span>autoparts@thriio.lk</span>
                </li>
              </ul>

              <div className="pt-2 space-y-2">
                <Link
                  href="/orders"
                  className="w-full h-10 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    chat
                  </span>
                  Contact Seller
                </Link>
                <a
                  href="#footer"
                  className="w-full h-10 rounded-xl border border-[#5B3DF5] text-[#5B3DF5] hover:bg-[#F5F3FF] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    directions
                  </span>
                  Get Directions
                </a>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-[#0F172A]">
                Garage Performance
              </h3>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-base font-extrabold text-[#0F172A]">1,240</p>
                  <p className="text-[10px] text-slate-500">Total Sales</p>
                </div>
                <div>
                  <p className="text-base font-extrabold text-[#0F172A]">4.8</p>
                  <p className="text-[10px] text-slate-500">Rating</p>
                </div>
                <div>
                  <p className="text-base font-extrabold text-[#0F172A]">98%</p>
                  <p className="text-[10px] text-slate-500">Positive</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-2">
              <h3 className="text-sm font-extrabold text-[#0F172A]">Location</h3>
              <div className="h-32 rounded-xl bg-gradient-to-br from-[#EEF2FF] via-[#E0F2FE] to-[#DCFCE7] flex flex-col items-center justify-center text-[#5B3DF5]">
                <span className="material-symbols-outlined text-[36px]">
                  location_on
                </span>
                <span className="text-xs font-bold text-[#0F172A]">
                  Jaffna, Sri Lanka
                </span>
              </div>
            </div>
          </aside>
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

      {quickViewSku && (
        <PartDetailModal
          sku={quickViewSku}
          onClose={() => setQuickViewSku(null)}
          onAddToCart={(p) => void handleAddToCart(p)}
        />
      )}
    </div>
  );
}
