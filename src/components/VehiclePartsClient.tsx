"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Part } from "@/data/parts";
import type { BackendCategory, BackendMake, BackendModel } from "@/lib/backend";
import { AuthModal, type AuthUser } from "./AuthModal";
import { CartDrawer, type CartItem } from "./CartDrawer";
import { CatalogCard } from "./CatalogCard";
import { ThriioNavbar } from "./ThriioNavbar";

const PartDetailModal = dynamic(
  () => import("./PartDetailModal").then((m) => m.PartDetailModal),
  { ssr: false }
);

interface VehiclePartsClientProps {
  makes: BackendMake[];
  categories: BackendCategory[];
  initialParts: Part[];
  initialTotal: number;
  backendConnected: boolean;
}

export function VehiclePartsClient({
  makes,
  categories,
  initialParts,
  initialTotal,
  backendConnected,
}: VehiclePartsClientProps) {
  const [lang, setLang] = useState<"EN" | "FR">("EN");
  const [searchInput, setSearchInput] = useState("");
  const [selectedMakeId, setSelectedMakeId] = useState<string>("");
  const [models, setModels] = useState<BackendModel[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string>("");
  const [selectedYear, setSelectedYear] = useState<string>("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("");
  const [condition, setCondition] = useState<string>("");
  const [sort, setSort] = useState<string>("relevance");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [parts, setParts] = useState<Part[]>(initialParts);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState(false);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartTotalCents, setCartTotalCents] = useState(0);
  const [cartCurrency, setCartCurrency] = useState("EUR");
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [quickViewSku, setQuickViewSku] = useState<string | null>(null);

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

  const fetchFiltered = useCallback(
    async (opts: {
      q?: string;
      makeId?: string;
      modelId?: string;
      year?: string;
      categoryId?: string;
      condition?: string;
      sort?: string;
    }) => {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        sp.set("page", "1");
        sp.set("page_size", "12");
        if (opts.q?.trim()) sp.set("q", opts.q.trim());
        if (opts.makeId) sp.set("make_id", opts.makeId);
        if (opts.modelId) sp.set("model_id", opts.modelId);
        if (opts.year) sp.set("year", opts.year);
        if (opts.categoryId) sp.set("category_id", opts.categoryId);
        if (opts.condition) sp.set("condition", opts.condition);
        if (opts.sort && opts.sort !== "relevance") sp.set("sort", opts.sort);

        const res = await fetch(`/api/parts?${sp.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setParts(Array.isArray(data.parts) ? data.parts : []);
          setTotal(typeof data.total === "number" ? data.total : 0);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    },
    []
  );

  async function handleMakeChange(nextMakeId: string) {
    setSelectedMakeId(nextMakeId);
    setSelectedModelId("");
    setModels([]);
    if (nextMakeId) {
      try {
        const res = await fetch(
          `/api/catalogue/models?makeId=${encodeURIComponent(nextMakeId)}`
        );
        if (res.ok) {
          const data = await res.json();
          setModels(Array.isArray(data.models) ? data.models : []);
        }
      } catch {
        // ignore
      }
    }
  }

  function handleFindParts(e?: React.FormEvent) {
    e?.preventDefault();
    void fetchFiltered({
      q: searchInput,
      makeId: selectedMakeId,
      modelId: selectedModelId,
      year: selectedYear,
      categoryId: selectedCategoryId,
      condition,
      sort,
    });
  }

  const selectedMake = makes.find((m) => m.id === selectedMakeId);
  const selectedModel = models.find((m) => m.id === selectedModelId);
  const vehicleLabel = useMemo(() => {
    const partsLabel = [
      selectedMake?.name,
      selectedModel?.name,
      selectedYear ? `(${selectedYear})` : "",
    ]
      .filter(Boolean)
      .join(" ");
    return partsLabel || "All Vehicles";
  }, [selectedMake, selectedModel, selectedYear]);

  function handleToggleWishlist(id: string) {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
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

      {/* Banner */}
      <section className="relative bg-[#080D24] text-white py-8 overflow-hidden">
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
            Vehicle Parts
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-300 max-w-lg">
            Find the right parts for your vehicle model with guaranteed
            compatibility.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 space-y-6">
        {/* Breadcrumb + Search */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-8">
          <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 shrink-0">
            <Link href="/" className="hover:text-[#5B3DF5] inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">home</span>
              Home
            </Link>
            <span>›</span>
            <span className="font-semibold text-[#0F172A]">Vehicle Parts</span>
          </nav>

          <form
            onSubmit={handleFindParts}
            className="flex-1 max-w-[700px] flex items-center gap-2"
          >
            <div className="flex-1 flex items-center gap-2 h-10 px-4 rounded-full bg-white border border-slate-200 focus-within:border-[#5B3DF5]">
              <span className="material-symbols-outlined text-slate-400 text-[18px]">
                search
              </span>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search parts for your vehicle (e.g. Toyota Brake Pad)"
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-10 px-6 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <span>Search</span>
              <span className="material-symbols-outlined text-[16px]">search</span>
            </button>
          </form>
        </div>

        {/* Select Your Vehicle Bar */}
        <form
          onSubmit={handleFindParts}
          className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_6px_24px_rgba(8,13,36,0.06)] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end"
        >
          <div className="lg:col-span-3 flex items-center gap-2.5 self-center">
            <div className="w-10 h-10 rounded-xl bg-[#F1F0FF] text-[#5B3DF5] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[22px]">
                directions_car
              </span>
            </div>
            <div>
              <p className="text-sm font-extrabold text-[#0F172A]">
                Select Your Vehicle
              </p>
              <p className="text-xs text-slate-500">Filter by fitment</p>
            </div>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Make
            </label>
            <select
              value={selectedMakeId}
              onChange={(e) => void handleMakeChange(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium focus:outline-none focus:border-[#5B3DF5]"
            >
              <option value="">All Makes</option>
              {makes.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Model
            </label>
            <select
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              disabled={!selectedMakeId}
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium disabled:opacity-50 focus:outline-none focus:border-[#5B3DF5]"
            >
              <option value="">All Models</option>
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Year
            </label>
            <input
              type="number"
              min={1980}
              max={2030}
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              placeholder="e.g. 2018"
              className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#5B3DF5]"
            />
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              className="w-full h-10 px-5 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Find Parts</span>
              <span className="material-symbols-outlined text-[18px]">
                arrow_forward
              </span>
            </button>
          </div>
        </form>

        {!backendConnected && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-800">
            Backend API is offline. Start `services/api` to filter live vehicle compatibility.
          </div>
        )}

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sidebar */}
          <aside className="lg:col-span-3 xl:col-span-2.5 bg-white rounded-2xl border border-slate-200/90 p-5 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="inline-flex items-center gap-2 font-bold text-[#0F172A]">
                <span className="material-symbols-outlined text-[#5B3DF5] text-[20px]">
                  tune
                </span>
                Filters
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategoryId("");
                  setCondition("");
                  setSelectedMakeId("");
                  setSelectedModelId("");
                  setSelectedYear("");
                  setSearchInput("");
                  void fetchFiltered({});
                }}
                className="text-xs font-semibold text-[#5B3DF5] hover:underline cursor-pointer"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-bold text-[#0F172A]">Category</p>
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedCategoryId === ""}
                  onChange={() => {
                    setSelectedCategoryId("");
                    void fetchFiltered({
                      q: searchInput,
                      makeId: selectedMakeId,
                      modelId: selectedModelId,
                      year: selectedYear,
                      categoryId: "",
                      condition,
                      sort,
                    });
                  }}
                  className="accent-[#5B3DF5]"
                />
                All Parts
              </label>
              {categories.slice(0, 7).map((cat) => (
                <label
                  key={cat.id}
                  className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategoryId === cat.id}
                    onChange={() => {
                      const next = selectedCategoryId === cat.id ? "" : cat.id;
                      setSelectedCategoryId(next);
                      void fetchFiltered({
                        q: searchInput,
                        makeId: selectedMakeId,
                        modelId: selectedModelId,
                        year: selectedYear,
                        categoryId: next,
                        condition,
                        sort,
                      });
                    }}
                    className="accent-[#5B3DF5]"
                  />
                  <span className="truncate">
                    {lang === "FR" ? cat.name_fr : cat.name_en}
                  </span>
                </label>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-sm font-bold text-[#0F172A]">Condition</p>
              {["new", "refurbished", "used"].map((c) => (
                <label
                  key={c}
                  className="flex items-center gap-2 text-sm text-slate-600 capitalize cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={condition === c}
                    onChange={() => {
                      const next = condition === c ? "" : c;
                      setCondition(next);
                      void fetchFiltered({
                        q: searchInput,
                        makeId: selectedMakeId,
                        modelId: selectedModelId,
                        year: selectedYear,
                        categoryId: selectedCategoryId,
                        condition: next,
                        sort,
                      });
                    }}
                    className="accent-[#5B3DF5]"
                  />
                  {c}
                </label>
              ))}
            </div>
          </aside>

          {/* Right Column */}
          <div className="lg:col-span-9 xl:col-span-9.5 space-y-5">
            {/* Vehicle Summary Banner */}
            <div className="rounded-2xl bg-gradient-to-r from-[#EEF2FF] via-[#F3EFFE] to-[#E6F4F9] border border-indigo-100 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#5B3DF5] shrink-0">
                  <span className="material-symbols-outlined text-[30px]">
                    directions_car
                  </span>
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                    {vehicleLabel}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Guaranteed fitment listings across verified sellers
                  </p>
                </div>
              </div>
              <div className="inline-flex items-center gap-2.5 bg-white rounded-xl px-4 py-2.5 border border-emerald-200 shadow-sm shrink-0">
                <span className="material-symbols-outlined text-emerald-600 text-[24px]">
                  check_circle
                </span>
                <div>
                  <p className="text-base font-extrabold text-[#0F172A] leading-none">
                    {total}
                  </p>
                  <p className="text-[11px] text-slate-500">Compatible Parts</p>
                </div>
              </div>
            </div>

            {/* Header Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
                Compatible Parts for{" "}
                <span className="text-[#5B3DF5]">{vehicleLabel}</span>
              </h3>
              <div className="flex items-center gap-3">
                <select
                  value={sort}
                  onChange={(e) => {
                    const next = e.target.value;
                    setSort(next);
                    void fetchFiltered({
                      q: searchInput,
                      makeId: selectedMakeId,
                      modelId: selectedModelId,
                      year: selectedYear,
                      categoryId: selectedCategoryId,
                      condition,
                      sort: next,
                    });
                  }}
                  aria-label="Sort"
                  className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-sm font-medium cursor-pointer"
                >
                  <option value="relevance">Relevance</option>
                  <option value="newest">Newest</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
                <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    className={`w-8 h-8 rounded-md flex items-center justify-center cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-[#5B3DF5] text-white"
                        : "text-slate-500"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      grid_view
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    className={`w-8 h-8 rounded-md flex items-center justify-center cursor-pointer ${
                      viewMode === "list"
                        ? "bg-[#5B3DF5] text-white"
                        : "text-slate-500"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      view_list
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 animate-pulse"
                  >
                    <div className="h-36 rounded-xl bg-slate-100" />
                    <div className="h-4 w-3/4 rounded bg-slate-100" />
                    <div className="h-8 rounded-xl bg-slate-100" />
                  </div>
                ))}
              </div>
            ) : parts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 py-14 text-center text-sm text-slate-500">
                No compatible parts found for the selected vehicle filters.
              </div>
            ) : (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4"
                    : "flex flex-col gap-3.5"
                }
              >
                {parts.map((part) => (
                  <CatalogCard
                    key={part.id}
                    part={part}
                    viewMode={viewMode}
                    isWishlisted={wishlist.includes(part.id)}
                    onToggleWishlist={handleToggleWishlist}
                    onQuickView={(sku) => setQuickViewSku(sku)}
                    onAddToCart={(p) => void handleAddToCart(p)}
                  />
                ))}
              </div>
            )}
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
