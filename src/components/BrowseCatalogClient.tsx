"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Part } from "@/data/parts";
import type { BackendCategory, BackendMake } from "@/lib/backend";
import {
  getSavedVehicle,
  subscribeSavedVehicle,
  type SavedVehicle,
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

interface BrowseCatalogClientProps {
  variant: "browse" | "search";
  initialQuery?: string;
  initialCategoryId?: string;
  initialMakeId?: string;
  initialModelId?: string;
  initialYear?: string;
  initialParts: Part[];
  initialTotal: number;
  makes: BackendMake[];
  categories: BackendCategory[];
  backendConnected: boolean;
}

const PAGE_SIZE = 12;

export function BrowseCatalogClient({
  variant,
  initialQuery = "",
  initialCategoryId = "",
  initialMakeId = "",
  initialModelId = "",
  initialYear = "",
  initialParts,
  initialTotal,
  makes,
  categories,
  backendConnected,
}: BrowseCatalogClientProps) {
  const router = useRouter();
  const [lang, setLang] = useState<"EN" | "FR">("EN");

  // Search & filter state
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [selectedCategoryId, setSelectedCategoryId] = useState(initialCategoryId);
  const [selectedMakeId, setSelectedMakeId] = useState(initialMakeId);
  const [selectedModelId, setSelectedModelId] = useState(initialModelId);
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [makeSearch, setMakeSearch] = useState("");
  const [savedVehicle, setSavedVehicle] = useState<SavedVehicle | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [requestSending, setRequestSending] = useState(false);
  const [condition, setCondition] = useState<string>("");
  const [priceMin, setPriceMin] = useState<string>("");
  const [priceMax, setPriceMax] = useState<string>("");
  const [sort, setSort] = useState<string>(variant === "search" ? "relevance" : "newest");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Collapsible filter groups
  const [openCat, setOpenCat] = useState(true);
  const [openMake, setOpenMake] = useState(true);
  const [openCond, setOpenCond] = useState(variant === "search");
  const [openPrice, setOpenPrice] = useState(false);
  const [showAllCats, setShowAllCats] = useState(false);
  const [showAllMakes, setShowAllMakes] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Results state
  const [parts, setParts] = useState<Part[]>(initialParts);
  const [total, setTotal] = useState(initialTotal);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const didMountRef = useRef(false);

  // Auth / cart / wishlist / modals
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
      // ignore offline
    }
  }, []);

  const loadWishlist = useCallback(async () => {
    try {
      const res = await fetch("/api/wishlist");
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.listing_ids)) {
        setWishlist(data.listing_ids);
      }
    } catch {
      // ignore
    }
  }, []);

  const showToast = useCallback((next: ToastState) => {
    setToast(next);
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    queueMicrotask(() => setSavedVehicle(getSavedVehicle()));
    return subscribeSavedVehicle((v) => setSavedVehicle(v));
  }, []);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("triio_wishlist");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          queueMicrotask(() => setWishlist(parsed));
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
          void loadWishlist();
        }
      })
      .catch(() => {});
  }, [loadCart, loadWishlist]);

  const fetchParts = useCallback(
    async (opts: {
      q: string;
      categoryId: string;
      makeId: string;
      modelId: string;
      year: string;
      condition: string;
      sort: string;
      page: number;
    }) => {
      setLoading(true);
      setFetchError(null);
      try {
        const sp = new URLSearchParams();
        if (opts.q.trim()) sp.set("q", opts.q.trim());
        if (opts.categoryId) sp.set("category_id", opts.categoryId);
        if (opts.makeId) sp.set("make_id", opts.makeId);
        if (opts.modelId) sp.set("model_id", opts.modelId);
        if (opts.year) sp.set("year", opts.year);
        if (opts.condition) sp.set("condition", opts.condition);
        if (opts.sort && opts.sort !== "relevance") sp.set("sort", opts.sort);
        sp.set("page", String(opts.page));
        sp.set("page_size", String(PAGE_SIZE));

        const res = await fetch(`/api/parts?${sp.toString()}`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setFetchError(data.error || "Unable to fetch listings.");
          setParts([]);
          setTotal(0);
          return;
        }
        setParts(Array.isArray(data.parts) ? data.parts : []);
        setTotal(typeof data.total === "number" ? data.total : 0);
      } catch {
        setFetchError("Network error while fetching parts.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    void fetchParts({
      q: activeQuery,
      categoryId: selectedCategoryId,
      makeId: selectedMakeId,
      modelId: selectedModelId,
      year: selectedYear,
      condition,
      sort,
      page,
    });
  }, [
    activeQuery,
    selectedCategoryId,
    selectedMakeId,
    selectedModelId,
    selectedYear,
    condition,
    sort,
    page,
    fetchParts,
  ]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) {
      map.set(c.id, lang === "FR" ? c.name_fr : c.name_en);
    }
    return map;
  }, [categories, lang]);

  const displayedParts = useMemo(() => {
    const min = priceMin.trim() ? Number(priceMin) : null;
    const max = priceMax.trim() ? Number(priceMax) : null;
    return parts
      .filter((p) => {
        if (min !== null && !Number.isNaN(min) && p.price < min) return false;
        if (max !== null && !Number.isNaN(max) && p.price > max) return false;
        return true;
      })
      .map((p) => ({
        ...p,
        category:
          (p.categoryId && categoryNameMap.get(p.categoryId)) ||
          p.category ||
          "Auto Parts",
      }));
  }, [parts, priceMin, priceMax, categoryNameMap]);

  const filteredMakes = useMemo(() => {
    const q = makeSearch.trim().toLowerCase();
    const list = q ? makes.filter((m) => m.name.toLowerCase().includes(q)) : makes;
    return showAllMakes ? list : list.slice(0, 6);
  }, [makes, makeSearch, showAllMakes]);

  const visibleCategories = showAllCats ? categories : categories.slice(0, 6);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextQ = searchInput.trim();
    setActiveQuery(nextQ);
    setPage(1);
    const sp = new URLSearchParams();
    if (nextQ) sp.set("q", nextQ);
    if (selectedCategoryId) sp.set("category", selectedCategoryId);
    if (selectedMakeId) sp.set("make", selectedMakeId);
    const target = variant === "search" ? "/search" : "/browse";
    router.replace(`${target}${sp.toString() ? `?${sp.toString()}` : ""}`, {
      scroll: false,
    });
  }

  function handleClearAll() {
    setSearchInput("");
    setActiveQuery("");
    setSelectedCategoryId("");
    setSelectedMakeId("");
    setSelectedModelId("");
    setSelectedYear("");
    setMakeSearch("");
    setCondition("");
    setPriceMin("");
    setPriceMax("");
    setPage(1);
    router.replace(variant === "search" ? "/search" : "/browse", {
      scroll: false,
    });
  }

  async function handleRequestPart() {
    if (!user) {
      setAuthMode("login");
      setAuthOpen(true);
      showToast({
        message: "Sign in to submit a part request to verified sellers.",
        type: "info",
      });
      return;
    }
    setRequestSending(true);
    try {
      const title = activeQuery || "Requested Auto Part";
      const notes = [
        savedVehicle ? `Vehicle: ${savedVehicle.label}` : "",
        selectedYear ? `Year: ${selectedYear}` : "",
      ]
        .filter(Boolean)
        .join(" | ");
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: notes || "Customer requested this part from search.",
        }),
      });
      if (res.ok) {
        showToast({
          message: `Part request sent for "${title}". Sellers will respond shortly.`,
          type: "success",
        });
      } else {
        showToast({
          message: "Unable to submit request right now. Please try again.",
          type: "error",
        });
      }
    } catch {
      showToast({
        message: "Network error while submitting your part request.",
        type: "error",
      });
    } finally {
      setRequestSending(false);
    }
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

  const startIdx = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(page * PAGE_SIZE, total);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const sidebarContent = (
    <aside className="bg-white rounded-2xl border border-slate-200/90 shadow-[0_2px_16px_rgba(2,36,87,0.05)] p-5 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 text-[#0F172A] font-bold text-base">
          <span className="material-symbols-outlined text-[#5B3DF5] text-[20px]">
            tune
          </span>
          <span>Filters</span>
        </div>
        <button
          type="button"
          onClick={handleClearAll}
          className="text-xs font-semibold text-[#5B3DF5] hover:underline cursor-pointer"
        >
          Clear All
        </button>
      </div>

      {/* Category */}
      <div>
        <button
          type="button"
          onClick={() => setOpenCat((v) => !v)}
          className="w-full flex items-center justify-between text-sm font-bold text-[#0F172A] mb-3 cursor-pointer"
        >
          <span>Category</span>
          <span className="material-symbols-outlined text-[18px] text-slate-400">
            {openCat ? "expand_less" : "expand_more"}
          </span>
        </button>
        {openCat && (
          <div className="space-y-2">
            <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedCategoryId === ""}
                onChange={() => {
                  setSelectedCategoryId("");
                  setPage(1);
                }}
                className="w-4 h-4 accent-[#5B3DF5] rounded"
              />
              <span className={selectedCategoryId === "" ? "font-semibold text-[#0F172A]" : ""}>
                All Parts
              </span>
            </label>
            {visibleCategories.map((cat) => {
              const checked = selectedCategoryId === cat.id;
              return (
                <label
                  key={cat.id}
                  className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-[#0F172A] cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      setSelectedCategoryId(checked ? "" : cat.id);
                      setPage(1);
                    }}
                    className="w-4 h-4 accent-[#5B3DF5] rounded"
                  />
                  <span className={`truncate ${checked ? "font-semibold text-[#5B3DF5]" : ""}`}>
                    {lang === "FR" ? cat.name_fr : cat.name_en}
                  </span>
                </label>
              );
            })}
            {categories.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllCats((v) => !v)}
                className="text-xs font-semibold text-[#5B3DF5] hover:underline pt-1 inline-flex items-center gap-0.5 cursor-pointer"
              >
                {showAllCats ? "Show Less" : "Show More"}
                <span className="material-symbols-outlined text-[15px]">
                  {showAllCats ? "expand_less" : "expand_more"}
                </span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Vehicle / Make */}
      <div className="pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setOpenMake((v) => !v)}
          className="w-full flex items-center justify-between text-sm font-bold text-[#0F172A] mb-3 cursor-pointer"
        >
          <span>Vehicle / Make</span>
          <span className="material-symbols-outlined text-[18px] text-slate-400">
            {openMake ? "expand_less" : "expand_more"}
          </span>
        </button>
        {openMake && (
          <div className="space-y-2.5">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-slate-400">
                search
              </span>
              <input
                type="text"
                value={makeSearch}
                onChange={(e) => setMakeSearch(e.target.value)}
                placeholder="Search make (e.g. Toyota)"
                className="w-full h-9 pl-8 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#5B3DF5] focus:bg-white"
              />
            </div>
            <div className="space-y-2">
              {filteredMakes.map((make) => {
                const checked = selectedMakeId === make.id;
                return (
                  <label
                    key={make.id}
                    className="flex items-center gap-2.5 text-sm text-slate-600 hover:text-[#0F172A] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        setSelectedMakeId(checked ? "" : make.id);
                        setPage(1);
                      }}
                      className="w-4 h-4 accent-[#5B3DF5] rounded"
                    />
                    <span className={checked ? "font-semibold text-[#5B3DF5]" : ""}>
                      {make.name}
                    </span>
                  </label>
                );
              })}
              {makes.length === 0 && (
                <p className="text-xs text-slate-400">No makes loaded.</p>
              )}
              {makes.length > 6 && !makeSearch.trim() && (
                <button
                  type="button"
                  onClick={() => setShowAllMakes((v) => !v)}
                  className="text-xs font-semibold text-[#5B3DF5] hover:underline pt-1 inline-flex items-center gap-0.5 cursor-pointer"
                >
                  {showAllMakes ? "Show Less" : "Show More"}
                  <span className="material-symbols-outlined text-[15px]">
                    {showAllMakes ? "expand_less" : "expand_more"}
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Condition */}
      <div className="pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setOpenCond((v) => !v)}
          className="w-full flex items-center justify-between text-sm font-bold text-[#0F172A] cursor-pointer"
        >
          <span>Condition</span>
          <span className="material-symbols-outlined text-[18px] text-slate-400">
            {openCond ? "expand_less" : "expand_more"}
          </span>
        </button>
        {openCond && (
          <div className="space-y-2 mt-3">
            {[
              { value: "new", label: "New" },
              { value: "refurbished", label: "Refurbished" },
              { value: "used", label: "Used" },
            ].map((item) => {
              const checked = condition === item.value;
              return (
                <label
                  key={item.value}
                  className="flex items-center gap-2.5 text-sm text-slate-600 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      setCondition(checked ? "" : item.value);
                      setPage(1);
                    }}
                    className="w-4 h-4 accent-[#5B3DF5] rounded"
                  />
                  <span>{item.label}</span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* Price Range */}
      <div className="pt-4 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setOpenPrice((v) => !v)}
          className="w-full flex items-center justify-between text-sm font-bold text-[#0F172A] cursor-pointer"
        >
          <span>Price Range</span>
          <span className="material-symbols-outlined text-[18px] text-slate-400">
            {openPrice ? "expand_less" : "expand_more"}
          </span>
        </button>
        {openPrice && (
          <div className="grid grid-cols-2 gap-2 mt-3">
            <input
              type="number"
              min={0}
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
              placeholder="Min (€)"
              className="h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#5B3DF5] focus:bg-white"
            />
            <input
              type="number"
              min={0}
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
              placeholder="Max (€)"
              className="h-9 px-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-[#5B3DF5] focus:bg-white"
            />
          </div>
        )}
      </div>
    </aside>
  );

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

      {/* Screen 1: Browse Parts Banner */}
      {variant === "browse" ? (
        <section className="relative bg-gradient-to-r from-[#EEF2FF] via-[#E2E4FF] to-[#0B1230] pb-12 pt-8 sm:pt-10 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-[58%] opacity-90"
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
          <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              Browse Parts
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-700 max-w-md">
              Explore thousands of verified automotive parts from trusted sellers
              across the region.
            </p>
          </div>
        </section>
      ) : (
        /* Screen 2: Search Results Banner */
        <section className="relative bg-[#080D24] py-8 sm:py-10 overflow-hidden text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-[60%] opacity-95"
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
              Search Results
            </h1>
            <p className="mt-1.5 text-sm sm:text-base text-slate-300 max-w-md">
              Find the right automotive parts from trusted sellers.
            </p>
          </div>
        </section>
      )}

      {/* Search Bar Strip */}
      {variant === "browse" ? (
        <div className="relative z-10 -mt-7 max-w-[980px] w-full mx-auto px-4">
          <form
            onSubmit={handleSearchSubmit}
            className="bg-white rounded-full shadow-[0_12px_36px_rgba(8,13,36,0.12)] border border-slate-200/80 p-1.5 sm:p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
          >
            <div className="flex items-center gap-2.5 flex-1 pl-4 pr-2">
              <span className="material-symbols-outlined text-slate-400 text-[20px]">
                search
              </span>
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search parts (e.g. Brake Pad, Alternator, Headlight...)"
                className="w-full h-10 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent"
              />
            </div>

            <div className="hidden sm:block w-px h-7 bg-slate-200" />

            <div className="flex items-center gap-1.5 px-3">
              <span className="material-symbols-outlined text-[#5B3DF5] text-[18px]">
                layers
              </span>
              <select
                value={selectedCategoryId}
                onChange={(e) => {
                  setSelectedCategoryId(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by category"
                className="h-10 text-sm font-medium text-slate-700 bg-transparent focus:outline-none cursor-pointer pr-2"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {lang === "FR" ? c.name_fr : c.name_en}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="h-11 px-7 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(91,61,245,0.35)] transition-all cursor-pointer shrink-0"
            >
              <span>Search</span>
              <span className="material-symbols-outlined text-[18px]">
                arrow_forward
              </span>
            </button>
          </form>
        </div>
      ) : (
        <div className="bg-white border-b border-slate-200/80">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-3.5 flex flex-col md:flex-row md:items-center gap-3 md:gap-8">
            <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 shrink-0">
              <Link
                href="/"
                className="inline-flex items-center gap-1 hover:text-[#5B3DF5] font-medium"
              >
                <span className="material-symbols-outlined text-[16px]">
                  home
                </span>
                Home
              </Link>
              <span>›</span>
              <span className="font-semibold text-[#0F172A]">
                Search Results
              </span>
            </nav>

            <form
              onSubmit={handleSearchSubmit}
              className="flex-1 max-w-[760px] flex items-center gap-2.5"
            >
              <div className="flex-1 flex items-center gap-2 h-11 px-4 rounded-full bg-slate-50 border border-slate-200 focus-within:border-[#5B3DF5] focus-within:bg-white transition-all">
                <span className="material-symbols-outlined text-slate-400 text-[20px]">
                  search
                </span>
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search brake pads, alternators, filters..."
                  className="flex-1 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      setActiveQuery("");
                      setPage(1);
                    }}
                    aria-label="Clear search"
                    className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      close
                    </span>
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="h-11 px-6 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-[0_6px_18px_rgba(91,61,245,0.3)] cursor-pointer shrink-0"
              >
                <span>Search</span>
                <span className="material-symbols-outlined text-[18px]">
                  search
                </span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Main 2-Column Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-7 sm:py-9">
        {!backendConnected && (
          <div className="mb-5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs sm:text-sm text-amber-800 flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">
              cloud_off
            </span>
            <span>
              Backend API is currently offline (`http://localhost:3000`). Start{" "}
              <code className="font-mono">services/api</code> to load live parts.
            </span>
          </div>
        )}

        {/* Mobile Filter Toggle */}
        <div className="lg:hidden mb-4">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="w-full h-11 rounded-xl bg-white border border-slate-200 px-4 flex items-center justify-between text-sm font-semibold text-[#0F172A] shadow-sm cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <span className="material-symbols-outlined text-[#5B3DF5] text-[20px]">
                tune
              </span>
              Filters
            </span>
            <span className="material-symbols-outlined text-[20px]">
              {mobileFiltersOpen ? "expand_less" : "expand_more"}
            </span>
          </button>
          {mobileFiltersOpen && <div className="mt-3">{sidebarContent}</div>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Sidebar */}
          <div className="hidden lg:block lg:col-span-3 xl:col-span-2.5 sticky top-20">
            {sidebarContent}
          </div>

          {/* Results Column */}
          <div className="lg:col-span-9 xl:col-span-9.5 space-y-5">
            {/* Results Header */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                {variant === "search" && (
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#0F172A] tracking-tight mb-1">
                    {activeQuery ? (
                      <>
                        Results for{" "}
                        <span className="text-[#5B3DF5]">
                          &ldquo;{activeQuery}&rdquo;
                        </span>
                      </>
                    ) : (
                      "All Search Results"
                    )}
                  </h2>
                )}
                <p className="text-sm text-slate-600">
                  Showing{" "}
                  <span className="font-semibold text-[#0F172A]">
                    {startIdx} – {endIdx}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-[#0F172A]">
                    {total.toLocaleString()}
                  </span>{" "}
                  {variant === "search" ? "results" : "parts"}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <span className="hidden sm:inline">Sort by:</span>
                  <select
                    value={sort}
                    onChange={(e) => {
                      setSort(e.target.value);
                      setPage(1);
                    }}
                    aria-label="Sort results"
                    className="h-9 px-3 rounded-lg bg-white border border-slate-200 text-sm font-medium text-[#0F172A] focus:outline-none focus:border-[#5B3DF5] cursor-pointer"
                  >
                    <option value="relevance">Relevance</option>
                    <option value="newest">Newest</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>

                <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-[#5B3DF5] text-white"
                        : "text-slate-500 hover:text-[#0F172A]"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      grid_view
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                      viewMode === "list"
                        ? "bg-[#5B3DF5] text-white"
                        : "text-slate-500 hover:text-[#0F172A]"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      view_list
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {fetchError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
                {fetchError}
              </div>
            )}

            {/* Active Filter Chips */}
            {(activeQuery ||
              selectedCategoryId ||
              selectedMakeId ||
              selectedModelId ||
              selectedYear ||
              condition ||
              priceMin ||
              priceMax) && (
              <div className="flex flex-wrap items-center gap-2">
                {activeQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      setActiveQuery("");
                      setPage(1);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F1F0FF] border border-[#5B3DF5]/30 text-[#5B3DF5] text-xs font-semibold cursor-pointer"
                  >
                    <span>&ldquo;{activeQuery}&rdquo;</span>
                    <span className="material-symbols-outlined text-[14px]">
                      close
                    </span>
                  </button>
                )}
                {selectedCategoryId && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategoryId("");
                      setPage(1);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-semibold cursor-pointer hover:border-[#5B3DF5]"
                  >
                    <span>
                      {categoryNameMap.get(selectedCategoryId) || "Category"}
                    </span>
                    <span className="material-symbols-outlined text-[14px]">
                      close
                    </span>
                  </button>
                )}
                {selectedMakeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMakeId("");
                      setSelectedModelId("");
                      setPage(1);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold cursor-pointer"
                  >
                    <span>
                      {makes.find((m) => m.id === selectedMakeId)?.name ||
                        savedVehicle?.makeName ||
                        "Make"}
                    </span>
                    <span className="material-symbols-outlined text-[14px]">
                      close
                    </span>
                  </button>
                )}
                {selectedYear && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedYear("");
                      setPage(1);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold cursor-pointer"
                  >
                    <span>Year: {selectedYear}</span>
                    <span className="material-symbols-outlined text-[14px]">
                      close
                    </span>
                  </button>
                )}
                {condition && (
                  <button
                    type="button"
                    onClick={() => {
                      setCondition("");
                      setPage(1);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-slate-200 text-slate-700 text-xs font-semibold capitalize cursor-pointer hover:border-[#5B3DF5]"
                  >
                    <span>{condition}</span>
                    <span className="material-symbols-outlined text-[14px]">
                      close
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="text-xs font-semibold text-slate-500 hover:text-[#5B3DF5] underline px-1 cursor-pointer"
                >
                  Reset all
                </button>
              </div>
            )}

            {/* Loading Skeletons */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3 animate-pulse"
                  >
                    <div className="h-40 rounded-xl bg-slate-100" />
                    <div className="h-4 w-3/4 rounded bg-slate-100" />
                    <div className="h-3 w-1/2 rounded bg-slate-100" />
                    <div className="h-9 rounded-xl bg-slate-100" />
                  </div>
                ))}
              </div>
            ) : displayedParts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 py-16 px-6 text-center space-y-3">
                <span className="material-symbols-outlined text-[48px] text-slate-300">
                  search_off
                </span>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  No matching parts found
                </h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Try clearing some filters, searching with another OEM
                  reference, or request this part directly from verified sellers.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#0F172A] text-sm font-semibold cursor-pointer"
                  >
                    Clear Filters
                  </button>
                  <button
                    type="button"
                    disabled={requestSending}
                    onClick={() => void handleRequestPart()}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] text-white text-sm font-semibold hover:brightness-110 disabled:opacity-60 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      add_comment
                    </span>
                    {requestSending ? "Sending..." : "Request This Part"}
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4"
                    : "flex flex-col gap-3.5"
                }
              >
                {displayedParts.map((part) => (
                  <CatalogCard
                    key={part.id}
                    part={part}
                    viewMode={viewMode}
                    isWishlisted={wishlist.includes(part.id)}
                    vehicleFitLabel={
                      savedVehicle &&
                      selectedMakeId &&
                      selectedMakeId === savedVehicle.makeId
                        ? savedVehicle.label
                        : null
                    }
                    onToggleWishlist={handleToggleWishlist}
                    onQuickView={(sku) => setQuickViewSku(sku)}
                    onAddToCart={(p) => void handleAddToCart(p)}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="pt-4 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 disabled:opacity-40 hover:border-[#5B3DF5] cursor-pointer"
                >
                  Previous
                </button>
                <span className="text-xs sm:text-sm text-slate-600 px-3">
                  Page <strong className="text-[#0F172A]">{page}</strong> of{" "}
                  <strong className="text-[#0F172A]">{totalPages}</strong>
                </span>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-9 px-3.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 disabled:opacity-40 hover:border-[#5B3DF5] cursor-pointer"
                >
                  Next
                </button>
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
          void loadWishlist();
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
