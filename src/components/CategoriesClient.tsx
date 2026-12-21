"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { Part } from "@/data/parts";
import type { BackendCategory } from "@/lib/backend";
import { AuthModal, type AuthUser } from "./AuthModal";
import { CartDrawer, type CartItem } from "./CartDrawer";
import { PartImage } from "./PartImage";
import { ThriioNavbar } from "./ThriioNavbar";

interface CategoriesClientProps {
  categories: BackendCategory[];
  initialParts: Part[];
  backendConnected: boolean;
}

const CATEGORY_ICONS = [
  { icon: "settings", color: "text-indigo-600 bg-indigo-50" },
  { icon: "disc_full", color: "text-rose-600 bg-rose-50" },
  { icon: "tune", color: "text-amber-600 bg-amber-50" },
  { icon: "directions_car", color: "text-slate-700 bg-slate-100" },
  { icon: "bolt", color: "text-violet-600 bg-violet-50" },
  { icon: "sync_alt", color: "text-blue-600 bg-blue-50" },
  { icon: "highlight", color: "text-sky-600 bg-sky-50" },
  { icon: "filter_alt", color: "text-orange-600 bg-orange-50" },
  { icon: "ac_unit", color: "text-cyan-600 bg-cyan-50" },
  { icon: "local_gas_station", color: "text-emerald-600 bg-emerald-50" },
  { icon: "air", color: "text-slate-600 bg-slate-100" },
  { icon: "build", color: "text-teal-600 bg-teal-50" },
];

export function CategoriesClient({
  categories,
  initialParts,
  backendConnected,
}: CategoriesClientProps) {
  const router = useRouter();
  const [lang, setLang] = useState<"EN" | "FR">("EN");
  const [searchInput, setSearchInput] = useState("");
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    categories[0]?.id ?? ""
  );
  const [popularParts, setPopularParts] = useState<Part[]>(initialParts);
  const [loadingParts, setLoadingParts] = useState(false);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartTotalCents, setCartTotalCents] = useState(0);
  const [cartCurrency, setCartCurrency] = useState("EUR");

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

  async function selectCategory(catId: string) {
    setActiveCategoryId(catId);
    setLoadingParts(true);
    try {
      const sp = new URLSearchParams();
      sp.set("page", "1");
      sp.set("page_size", "5");
      if (catId) sp.set("category_id", catId);
      const res = await fetch(`/api/parts?${sp.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setPopularParts(Array.isArray(data.parts) ? data.parts : []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingParts(false);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchInput.trim();
    router.push(`/search${q ? `?q=${encodeURIComponent(q)}` : ""}`);
  }

  async function handleAddToCart(partId: string) {
    if (!user) {
      setAuthMode("login");
      setAuthOpen(true);
      return;
    }
    const res = await fetch("/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ listingId: partId }),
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

  const activeCategory = categories.find((c) => c.id === activeCategoryId);
  const activeCatName = activeCategory
    ? lang === "FR"
      ? activeCategory.name_fr
      : activeCategory.name_en
    : "All Parts";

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

      {/* Banner */}
      <section className="relative bg-[#080D24] text-white pt-8 pb-12 overflow-hidden">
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
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Automotive Categories
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-300 max-w-lg">
            Explore a wide range of quality automotive parts for all vehicle
            types.
          </p>
        </div>
      </section>

      {/* Overlapping Search Bar */}
      <div className="relative z-10 -mt-7 max-w-[820px] w-full mx-auto px-4">
        <form
          onSubmit={handleSearch}
          className="bg-white rounded-full p-1.5 sm:p-2 shadow-[0_12px_36px_rgba(8,13,36,0.12)] border border-slate-200 flex items-center gap-2"
        >
          <div className="flex-1 flex items-center gap-2.5 pl-4 pr-2">
            <span className="material-symbols-outlined text-slate-400 text-[20px]">
              search
            </span>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search for parts, categories, or brands (e.g. Engine, Brake, Toyota...)"
              className="w-full h-10 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
            />
          </div>
          <button
            type="submit"
            className="h-10 px-6 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <span>Search</span>
            <span className="material-symbols-outlined text-[18px]">search</span>
          </button>
        </form>
      </div>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500">
          <Link href="/" className="hover:text-[#5B3DF5] inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">home</span>
            Home
          </Link>
          <span>›</span>
          <span className="font-semibold text-[#0F172A]">Categories</span>
        </nav>

        {!backendConnected && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-800 flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">cloud_off</span>
            <span>Backend API is offline. Start `services/api` to load live categories.</span>
          </div>
        )}

        {/* 4-Column Category Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat, idx) => {
            const style = CATEGORY_ICONS[idx % CATEGORY_ICONS.length];
            const isSelected = cat.id === activeCategoryId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => void selectCategory(cat.id)}
                className={`group text-left bg-white rounded-2xl border-2 p-4 flex items-center gap-4 transition-all cursor-pointer ${
                  isSelected
                    ? "border-[#5B3DF5] shadow-[0_8px_24px_rgba(91,61,245,0.16)]"
                    : "border-slate-200/80 hover:border-[#8270F5]/60 shadow-[0_2px_10px_rgba(2,36,87,0.03)]"
                }`}
              >
                <div
                  className={`w-16 h-16 rounded-xl flex items-center justify-center shrink-0 ${style.color}`}
                >
                  <span className="material-symbols-outlined text-[32px]">
                    {style.icon}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm sm:text-base font-extrabold text-[#0F172A] truncate">
                    {lang === "FR" ? cat.name_fr : cat.name_en}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">Browse parts</p>
                </div>
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? "bg-[#5B3DF5] text-white"
                      : "bg-[#F1F0FF] text-[#5B3DF5] group-hover:bg-[#5B3DF5] group-hover:text-white"
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">
                    arrow_forward
                  </span>
                </span>
              </button>
            );
          })}
        </section>

        {/* Popular in This Category */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#0F172A]">
              Popular in This Category:{" "}
              <span className="text-[#5B3DF5]">{activeCatName}</span>
            </h2>
            <Link
              href={
                activeCategoryId
                  ? `/browse?category=${encodeURIComponent(activeCategoryId)}`
                  : "/browse"
              }
              className="text-sm font-semibold text-[#5B3DF5] hover:underline inline-flex items-center gap-1"
            >
              <span>View All {activeCatName}</span>
              <span className="material-symbols-outlined text-[18px]">
                arrow_forward
              </span>
            </Link>
          </div>

          {loadingParts ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 animate-pulse"
                >
                  <div className="h-32 rounded-xl bg-slate-100" />
                  <div className="h-4 w-3/4 rounded bg-slate-100" />
                  <div className="h-5 w-1/2 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : popularParts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 py-10 text-center text-sm text-slate-500">
              No parts listed in this category yet.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {popularParts.slice(0, 5).map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-[#8270F5]/60 p-3.5 flex flex-col gap-2.5 shadow-[0_2px_10px_rgba(2,36,87,0.03)] transition-all"
                >
                  <Link
                    href={`/parts/${p.id}`}
                    className="h-32 rounded-xl bg-[#F8FAFC] p-2 flex items-center justify-center"
                  >
                    <PartImage
                      src={p.image}
                      alt={p.name}
                      className="max-h-full object-contain"
                      iconSizeClass="text-[40px]"
                    />
                  </Link>
                  <Link
                    href={`/parts/${p.id}`}
                    className="text-xs sm:text-sm font-bold text-[#0F172A] hover:text-[#5B3DF5] line-clamp-2 leading-snug"
                  >
                    {p.name}
                  </Link>
                  <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                    <span className="text-sm sm:text-base font-extrabold text-[#5B3DF5]">
                      {p.currency === "USD" ? "$" : "€"}
                      {p.price.toFixed(2)}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleAddToCart(p.id)}
                      aria-label="Add to cart"
                      className="w-9 h-9 rounded-xl bg-[#F1F0FF] hover:bg-[#5B3DF5] text-[#5B3DF5] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        add_shopping_cart
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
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
    </div>
  );
}
