"use client";

import { useState, type FormEvent } from "react";
import {
  BRAND_MARQUES,
  HERO_IMAGE,
  SYSTEM_CATEGORIES,
  TRUST_PILLARS,
  VERIFIED_REVIEWS,
  type Part,
  type SystemGroup,
} from "@/data/parts";
import { PartDetailModal } from "./PartDetailModal";

interface AutoPartsStorefrontProps {
  initialParts: Part[];
}

const SYSTEM_TABS: SystemGroup[] = [
  "All Systems",
  "Chassis",
  "Powertrain",
  "Electrical",
];

export function AutoPartsStorefront({
  initialParts,
}: AutoPartsStorefrontProps) {
  const [lang, setLang] = useState<"EN" | "FR">("EN");
  const [vehicleTab, setVehicleTab] = useState<"car" | "vin">("car");
  const [selectedMake, setSelectedMake] = useState("bmw");
  const [selectedModel, setSelectedModel] = useState("g26");
  const [selectedYear, setSelectedYear] = useState("2024");
  const [selectedEngine, setSelectedEngine] = useState("420d");
  const [plateInput, setPlateInput] = useState("");
  const [oemInput, setOemInput] = useState("");
  const [headerSearch, setHeaderSearch] = useState("");

  const [activeSystem, setActiveSystem] = useState<SystemGroup>("All Systems");
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [parts, setParts] = useState<Part[]>(initialParts);
  const [isSearching, setIsSearching] = useState(false);
  const [filterLabel, setFilterLabel] = useState("Certified OEM Manufacturers");

  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartCount, setCartCount] = useState(2);
  const [cartTotal, setCartTotal] = useState(149.0);
  const [selectedSku, setSelectedSku] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  const visibleCategories =
    activeSystem === "All Systems"
      ? SYSTEM_CATEGORIES
      : SYSTEM_CATEGORIES.filter((c) => c.system === activeSystem);

  async function queryPartsApi(params: {
    q?: string;
    category?: string;
    system?: string;
    make?: string;
    label: string;
  }) {
    setIsSearching(true);
    try {
      const sp = new URLSearchParams();
      if (params.q) sp.set("q", params.q);
      if (params.category) sp.set("category", params.category);
      if (params.system && params.system !== "All Systems") {
        sp.set("system", params.system);
      }
      if (params.make) sp.set("make", params.make);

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
    const label = selectedMake
      ? `${selectedMake.toUpperCase()} • ${selectedYear} Compatible`
      : "Certified OEM Manufacturers";
    setActiveCategory("");
    queryPartsApi({ make: selectedMake, label });
    document.getElementById("oem-catalogue")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  function handleVinOemSearch() {
    const query = oemInput.trim() || plateInput.trim();
    queryPartsApi({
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

  function handleAddToCart(part: Part) {
    setCartCount((c) => c + 1);
    setCartTotal((t) => Number((t + part.price).toFixed(2)));
  }

  function toggleWishlist(sku: string) {
    setWishlist((prev) =>
      prev.includes(sku) ? prev.filter((item) => item !== sku) : [...prev, sku]
    );
  }

  function handleNewsletterSubmit(e: FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail("");
  }

  return (
    <>
      {/* FIXED 3-TIER HEADER */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#1E293B] shadow-md">
        {/* Top Utility Bar */}
        <div className="bg-[#0F172A] border-b border-slate-700/60">
          <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop h-8 flex items-center justify-between text-slate-300 font-label-caps text-[11px]">
            <div className="flex items-center gap-space-lg">
              <span className="flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-[13px] text-[#2563EB]">
                  local_shipping
                </span>
                Fast Express Delivery across Europe • 24/48h
              </span>
              <span className="hidden md:flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-[13px] text-[#2563EB]">
                  verified
                </span>
                100% Certified OEM Parts
              </span>
            </div>

            <div className="flex items-center gap-space-lg">
              <span className="hidden lg:flex items-center gap-space-xs">
                <span className="material-symbols-outlined text-[13px] text-[#2563EB]">
                  assignment_return
                </span>
                30-Day Hassle-Free Returns
              </span>
              <a
                className="flex items-center gap-space-xs hover:text-white transition-colors"
                href="tel:+33189452000"
              >
                <span className="material-symbols-outlined text-[13px] text-[#2563EB]">
                  support_agent
                </span>
                Expert Support: +33 1 89 45 20 00
              </a>
              <div className="flex items-center bg-slate-800/80 rounded-full border border-slate-700 p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={() => setLang("FR")}
                  className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                    lang === "FR"
                      ? "bg-[#2563EB] text-white font-bold"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  FR
                </button>
                <button
                  type="button"
                  onClick={() => setLang("EN")}
                  className={`px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                    lang === "EN"
                      ? "bg-[#2563EB] text-white font-bold"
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
        <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop h-16 flex items-center justify-between gap-space-lg text-white">
          <div className="flex items-center gap-space-lg">
            <a className="flex items-center gap-space-sm group" href="#">
              <div className="w-10 h-10 bg-[#2563EB] flex items-center justify-center rounded-lg relative overflow-hidden shadow-sm">
                <span className="font-headline-md text-white font-bold tracking-tighter">
                  AP
                </span>
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-blue-300" />
              </div>
              <div className="flex flex-col">
                <span className="font-headline-md text-xl tracking-tight text-white leading-none group-hover:text-blue-300 transition-colors font-bold">
                  AutoParts<span className="text-[#2563EB]">.fr</span>
                </span>
                <span className="font-label-caps text-[10px] tracking-[0.14em] text-slate-400 uppercase mt-space-xs">
                  High Precision Mechanical Engineering
                </span>
              </div>
            </a>
          </div>

          <form
            onSubmit={handleHeaderSearch}
            className="flex-1 max-w-xl mx-space-md hidden xl:block"
          >
            <div className="relative flex items-center">
              <input
                value={headerSearch}
                onChange={(e) => setHeaderSearch(e.target.value)}
                className="w-full h-11 pl-space-md pr-12 bg-[#0F172A] border border-slate-700 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-[#2563EB] transition-all rounded-lg"
                placeholder="Search by OEM reference or vehicle registration / VIN..."
                type="text"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-1 top-1 bottom-1 w-9 bg-[#2563EB] hover:bg-blue-600 text-white flex items-center justify-center transition-colors rounded-lg cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">
                  search
                </span>
              </button>
            </div>
          </form>

          <div className="flex items-center gap-space-md">
            <a
              className="hidden sm:flex items-center gap-space-xs px-space-md h-10 border border-slate-700 bg-[#0F172A] hover:border-[#2563EB] text-white transition-all rounded-lg"
              href="#vehicle-selector"
            >
              <span className="material-symbols-outlined text-[18px] text-[#2563EB]">
                directions_car
              </span>
              <div className="flex flex-col text-left">
                <span className="font-label-caps text-[10px] uppercase text-slate-400 leading-tight">
                  Selected Vehicle
                </span>
                <span className="font-label-caps text-[11px] text-white leading-tight font-semibold uppercase">
                  {selectedMake ? `${selectedMake} ${selectedYear}` : "Select Vehicle"}
                </span>
              </div>
            </a>

            <button
              type="button"
              aria-label="Wishlist"
              className="w-10 h-10 flex items-center justify-center border border-slate-700 bg-[#0F172A] hover:border-[#2563EB] text-slate-300 hover:text-white transition-all relative rounded-lg cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">
                favorite
              </span>
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#2563EB] text-white font-label-caps text-[10px] rounded-full flex items-center justify-center font-bold">
                  {wishlist.length}
                </span>
              )}
            </button>

            <a
              className="flex items-center gap-space-xs h-10 px-space-md bg-[#0F172A] hover:bg-slate-800 border border-slate-700 text-white transition-all relative rounded-lg"
              href="#oem-catalogue"
            >
              <span className="material-symbols-outlined text-[20px] text-[#2563EB]">
                shopping_cart
              </span>
              <span className="text-sm font-semibold hidden md:inline">
                €{cartTotal.toFixed(2)}
              </span>
              <span className="w-4 h-4 bg-[#2563EB] text-white font-label-caps text-[10px] rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            </a>
          </div>
        </div>

        {/* Navigation Bar */}
        <div className="border-t border-slate-700/60 hidden md:block">
          <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop">
            <nav className="flex items-center gap-space-xl h-11">
              <a
                aria-current="page"
                className="uppercase tracking-wider transition-colors flex items-center h-full border-b-2 border-[#2563EB] text-white font-bold text-xs font-label-caps"
                href="#"
              >
                Home
              </a>
              <a
                className="font-label-caps text-xs uppercase tracking-wider text-slate-300 hover:text-white hover:border-b-2 hover:border-[#2563EB] transition-colors flex items-center h-full"
                href="#catalogue"
              >
                Car Parts
              </a>
              <a
                className="font-label-caps text-xs uppercase tracking-wider text-slate-300 hover:text-white hover:border-b-2 hover:border-[#2563EB] transition-colors flex items-center h-full"
                href="#vehicle-selector"
              >
                By Vehicle
              </a>
              <a
                className="font-label-caps text-xs uppercase tracking-wider text-slate-300 hover:text-white hover:border-b-2 hover:border-[#2563EB] transition-colors flex items-center h-full"
                href="#brands"
              >
                Official Brands
              </a>
              <a
                className="font-label-caps text-xs uppercase tracking-wider text-slate-300 hover:text-white hover:border-b-2 hover:border-[#2563EB] transition-colors flex items-center h-full"
                href="#deals"
              >
                Deals &amp; Offers
              </a>
              <a
                className="font-label-caps text-xs uppercase tracking-wider text-slate-300 hover:text-white hover:border-b-2 hover:border-[#2563EB] transition-colors flex items-center h-full"
                href="#workshop"
              >
                Workshop &amp; Advice
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="w-full pt-[96px] md:pt-[136px] bg-[#F8FAFC] min-h-[calc(100vh-136px)]">
        <div className="flex flex-col w-full">
          {/* SECTION 01: HERO & VEHICLE SELECTOR */}
          <section
            className="relative w-full overflow-hidden bg-[#F8FAFC] border-b border-slate-200"
            id="vehicle-selector"
          >
            <div className="relative w-full min-h-[580px] flex items-center justify-center py-space-xl overflow-hidden bg-[#0F172A]">
              <div className="absolute inset-0 z-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={HERO_IMAGE}
                  alt="High Performance Vehicle"
                  className="w-full h-full object-cover object-center scale-105 blur-[2px] opacity-40"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/80 via-[#0F172A]/60 to-[#0F172A]" />
              </div>

              <div className="relative z-10 max-w-[1440px] w-full mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop flex flex-col items-center text-center">
                <h1 className="font-headline-lg text-4xl lg:text-5xl text-white tracking-tight font-bold leading-tight max-w-3xl mb-space-xs">
                  The Right Parts.{" "}
                  <span className="text-[#2563EB] font-extrabold">
                    For Every Journey.
                  </span>
                </h1>
                <p className="text-base text-slate-300 max-w-2xl leading-relaxed mb-space-lg">
                  Genuine OEM and certified aftermarket replacement parts for
                  all vehicle marques. Precision engineering, manufacturer
                  compliance, and 24h express dispatch across Europe.
                </p>

                {/* Glassmorphic Vehicle Search Panel */}
                <div className="w-full max-w-4xl bg-[#1E293B]/85 backdrop-blur-md rounded-2xl border border-white/10 p-space-md md:p-space-lg shadow-2xl text-left">
                  <div className="flex flex-wrap items-center justify-between gap-space-sm mb-space-md pb-space-sm border-b border-slate-700/80">
                    <div className="flex flex-wrap items-center gap-space-xs">
                      <button
                        type="button"
                        onClick={() => setVehicleTab("car")}
                        className={`px-space-md py-2.5 rounded-lg font-label-caps text-xs uppercase tracking-wider transition-colors flex items-center gap-2 cursor-pointer ${
                          vehicleTab === "car"
                            ? "bg-[#2563EB] text-white font-semibold shadow-sm"
                            : "bg-[#0F172A]/80 text-slate-300 hover:text-white border border-slate-700"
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
                        className={`px-space-md py-2.5 rounded-lg font-label-caps text-xs uppercase tracking-wider transition-colors flex items-center gap-2 cursor-pointer ${
                          vehicleTab === "vin"
                            ? "bg-[#2563EB] text-white font-semibold shadow-sm"
                            : "bg-[#0F172A]/80 text-slate-300 hover:text-white border border-slate-700"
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
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-space-sm items-end">
                      <div className="lg:col-span-3">
                        <label className="block font-label-caps text-[11px] uppercase tracking-wider text-slate-200 mb-1.5">
                          1. Make
                        </label>
                        <div className="relative">
                          <select
                            value={selectedMake}
                            onChange={(e) => setSelectedMake(e.target.value)}
                            className="w-full h-12 pl-3.5 pr-8 bg-[#0F172A]/90 text-white text-sm border border-slate-700 focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all appearance-none cursor-pointer rounded-xl font-medium"
                          >
                            <option value="">All makes...</option>
                            <option value="bmw">BMW Group</option>
                            <option value="peugeot">Peugeot</option>
                            <option value="renault">Renault</option>
                            <option value="mercedes">Mercedes-Benz</option>
                            <option value="volkswagen">Volkswagen</option>
                            <option value="audi">Audi</option>
                            <option value="citroen">Citroën</option>
                            <option value="toyota">Toyota</option>
                          </select>
                          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-[18px]">
                            expand_more
                          </span>
                        </div>
                      </div>

                      <div className="lg:col-span-3">
                        <label className="block font-label-caps text-[11px] uppercase tracking-wider text-slate-200 mb-1.5">
                          2. Model
                        </label>
                        <div className="relative">
                          <select
                            value={selectedModel}
                            onChange={(e) => setSelectedModel(e.target.value)}
                            className="w-full h-12 pl-3.5 pr-8 bg-[#0F172A]/90 text-white text-sm border border-slate-700 focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all appearance-none cursor-pointer rounded-xl font-medium"
                          >
                            <option value="">Select model...</option>
                            <option value="g26">4 Series Gran Coupé (G26)</option>
                            <option value="g22">4 Series Coupé (G22)</option>
                            <option value="g20">3 Series Saloon (G20)</option>
                            <option value="308">308 III (P51)</option>
                            <option value="clio5">Clio V</option>
                            <option value="golf8">Golf VIII</option>
                          </select>
                          <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-[18px]">
                            expand_more
                          </span>
                        </div>
                      </div>

                      <div className="lg:col-span-2">
                        <label className="block font-label-caps text-[11px] uppercase tracking-wider text-slate-200 mb-1.5">
                          3. Year
                        </label>
                        <div className="relative">
                          <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="w-full h-12 pl-3.5 pr-8 bg-[#0F172A]/90 text-white text-sm border border-slate-700 focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all appearance-none cursor-pointer rounded-xl font-medium"
                          >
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

                      <div className="lg:col-span-2">
                        <label className="block font-label-caps text-[11px] uppercase tracking-wider text-slate-200 mb-1.5">
                          4. Engine &amp; Trim
                        </label>
                        <div className="relative">
                          <select
                            value={selectedEngine}
                            onChange={(e) => setSelectedEngine(e.target.value)}
                            className="w-full h-12 pl-3.5 pr-8 bg-[#0F172A]/90 text-white text-sm border border-slate-700 focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] transition-all appearance-none cursor-pointer rounded-xl font-medium"
                          >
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
                          className="w-full h-12 bg-[#2563EB] hover:bg-blue-600 text-white font-label-caps text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-lg font-semibold rounded-xl cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            search
                          </span>
                          <span>Search Parts</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-space-sm items-end">
                      <div className="md:col-span-5">
                        <label className="block font-label-caps text-[11px] uppercase tracking-wider text-slate-200 mb-1.5">
                          License Plate / Vehicle Registration
                        </label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3.5 font-headline-md text-sm font-bold text-[#2563EB]">
                            EU
                          </span>
                          <input
                            value={plateInput}
                            onChange={(e) => setPlateInput(e.target.value)}
                            className="w-full h-12 pl-12 pr-3 uppercase font-headline-md text-sm tracking-wider bg-[#0F172A] border border-slate-700 focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] text-white placeholder:text-slate-400 focus:outline-none rounded-xl"
                            placeholder="AB-123-CD or GB21 ABC"
                            type="text"
                          />
                        </div>
                      </div>

                      <div className="md:col-span-5">
                        <label className="block font-label-caps text-[11px] uppercase tracking-wider text-slate-200 mb-1.5">
                          Or OEM Manufacturer / Supplier Part Number
                        </label>
                        <input
                          value={oemInput}
                          onChange={(e) => setOemInput(e.target.value)}
                          className="w-full h-12 px-3.5 text-sm bg-[#0F172A] border border-slate-700 focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB] text-white placeholder:text-slate-400 focus:outline-none rounded-xl"
                          placeholder="e.g. 34116860017, BR-99824, 0986048..."
                          type="text"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <button
                          type="button"
                          onClick={handleVinOemSearch}
                          className="w-full h-12 bg-[#2563EB] hover:bg-blue-600 text-white font-label-caps text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md font-semibold rounded-xl cursor-pointer"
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
                <div className="flex flex-wrap items-center justify-center gap-y-space-xs gap-x-space-lg text-slate-400 font-label-caps text-[11px] mt-space-md">
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#2563EB] text-[16px]">
                      verified
                    </span>
                    Manufacturer Warranty
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#2563EB] text-[16px]">
                      bolt
                    </span>
                    24h Express Dispatch
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[#2563EB] text-[16px]">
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
            className="w-full bg-[#F1F5F9] py-space-md border-y border-slate-200"
            id="brands"
          >
            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop">
              <div className="flex items-center justify-between gap-space-lg overflow-x-auto py-2 no-scrollbar">
                {BRAND_MARQUES.map((brand, idx) => (
                  <div key={brand} className="flex items-center gap-space-lg">
                    <button
                      type="button"
                      onClick={() => {
                        queryPartsApi({
                          q: brand,
                          label: `Brand: ${brand}`,
                        });
                        document
                          .getElementById("oem-catalogue")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className="font-headline-md text-sm font-bold tracking-widest text-slate-500 hover:text-[#0F172A] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {brand}
                    </button>
                    {idx < BRAND_MARQUES.length - 1 && (
                      <span className="text-slate-300 font-bold">•</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 03: OFFICIAL PARTS & SYSTEMS */}
          <section
            className="w-full bg-[#0F172A] text-white py-space-xl my-space-lg relative overflow-hidden border-y border-slate-700/80"
            id="catalogue"
          >
            <div className="absolute -top-40 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-40 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop relative z-10">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-space-xl gap-space-lg">
                <div className="space-y-space-xs">
                  <h2 className="font-headline-lg text-3xl lg:text-4xl text-white font-extrabold tracking-tight">
                    Official Parts &amp; Systems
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
                      className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                        activeSystem === tab
                          ? "bg-[#2563EB] text-white font-semibold shadow-sm"
                          : "bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700/80 border border-slate-700/60"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-space-md">
                {visibleCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id, cat.name)}
                    className={`group bg-slate-800/60 backdrop-blur-md border rounded-2xl p-space-md shadow-lg transition-all flex flex-col justify-between text-left cursor-pointer relative overflow-hidden ${
                      activeCategory === cat.id
                        ? "border-[#2563EB] bg-slate-800/95"
                        : "border-slate-700/60 hover:border-[#2563EB] hover:bg-slate-800/90"
                    }`}
                  >
                    <div className="w-full h-40 bg-gradient-to-b from-slate-900/60 to-slate-800/40 rounded-xl p-3 mb-space-sm flex items-center justify-center overflow-hidden border border-slate-700/40 group-hover:scale-105 transition-transform duration-300">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={cat.name}
                        className="max-h-full max-w-full object-contain drop-shadow-lg"
                        src={cat.image}
                      />
                    </div>
                    <div>
                      <h3 className="font-headline-sm text-base font-bold text-white group-hover:text-blue-300 transition-colors leading-snug">
                        {cat.name}
                      </h3>
                      <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                        {cat.subtitle}
                      </p>
                      <span className="font-label-caps text-[10px] text-[#2563EB] group-hover:text-blue-300 uppercase tracking-wider inline-flex items-center gap-1 mt-2.5 font-medium">
                        Explore parts{" "}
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
            className="w-full bg-[#F8FAFC] py-space-xl border-y border-slate-200"
            id="oem-catalogue"
          >
            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-space-lg gap-space-md">
                <div>
                  <div className="inline-flex items-center gap-space-xs px-2.5 py-1 bg-blue-50 border border-blue-200 rounded text-[#2563EB] font-label-caps text-[11px] tracking-widest uppercase mb-space-xs font-semibold">
                    REFERENCE CATALOG
                  </div>
                  <h2 className="font-headline-lg text-3xl text-[#0F172A] font-bold tracking-tight">
                    Top-Rated Genuine OEM Parts
                  </h2>
                </div>

                <div className="flex items-center gap-space-sm">
                  <span className="font-label-caps text-xs text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded">
                    Active filter: {filterLabel}
                  </span>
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
                      className="font-label-caps text-xs text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              {isSearching ? (
                <div className="py-16 text-center text-slate-500 font-label-caps text-xs uppercase tracking-wider">
                  Querying OEM parts catalog...
                </div>
              ) : parts.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center">
                  <p className="font-headline-sm text-lg font-bold text-[#0F172A]">
                    No matching OEM parts found
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    Try another SKU, OEM reference, or reset the active filter.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-space-md">
                  {parts.map((part) => {
                    const isWishlisted = wishlist.includes(part.sku);
                    return (
                      <div
                        key={part.sku}
                        className="bg-white border border-slate-200 rounded-lg p-space-md flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow relative group"
                      >
                        <div className="absolute top-3 left-3 z-10 bg-[#2563EB] text-white font-label-caps text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                          -{part.discountPercent}%
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleWishlist(part.sku)}
                          className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                            isWishlisted
                              ? "bg-blue-50 text-[#2563EB]"
                              : "bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-[#2563EB]"
                          }`}
                          title="Add to wishlist"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            favorite
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setSelectedSku(part.sku)}
                          className="w-full h-44 bg-[#F8FAFC] rounded flex items-center justify-center overflow-hidden mb-space-sm p-3 border border-slate-100 cursor-pointer"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            alt={part.name}
                            className="max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                            src={part.image}
                          />
                        </button>

                        <div className="space-y-space-xs flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between text-slate-500 font-label-caps text-[11px] mb-1">
                              <span className="font-bold text-[#0F172A]">
                                {part.brand}
                              </span>
                              <span>SKU: {part.sku}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setSelectedSku(part.sku)}
                              className="text-left cursor-pointer"
                            >
                              <h4 className="font-headline-sm text-base font-bold text-[#0F172A] hover:text-[#2563EB] transition-colors line-clamp-2 leading-snug">
                                {part.name}
                              </h4>
                            </button>
                            <div className="flex items-center gap-1.5 mt-1 text-slate-500 font-label-caps text-[11px]">
                              <div className="flex text-[#2563EB]">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <span
                                    key={i}
                                    className="material-symbols-outlined text-[14px]"
                                  >
                                    star
                                  </span>
                                ))}
                              </div>
                              <span>
                                {part.rating.toFixed(1)} ({part.reviewsCount}{" "}
                                reviews)
                              </span>
                            </div>
                          </div>

                          <div className="pt-space-md">
                            <div className="flex items-baseline gap-2 mb-space-xs">
                              <span className="font-headline-lg text-2xl font-bold text-[#0F172A]">
                                €{part.price.toFixed(2)}
                              </span>
                              <span className="text-sm text-slate-400 line-through">
                                €{part.originalPrice.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-[11px] font-label-caps text-emerald-500 mb-space-sm font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                              <span>In stock • {part.dispatchTime}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleAddToCart(part)}
                              className="w-full h-10 bg-[#2563EB] hover:bg-blue-600 text-white font-label-caps text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors font-semibold shadow-sm rounded-lg cursor-pointer"
                            >
                              <span className="material-symbols-outlined text-[17px]">
                                add_shopping_cart
                              </span>
                              <span>Add to Cart</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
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
                  <span className="inline-block px-3 py-1 bg-slate-100 border border-slate-200 rounded-lg text-[#0F172A] font-label-caps text-[11px] uppercase tracking-wider font-semibold">
                    WORKSHOP PROGRAM 2025
                  </span>
                  <h3 className="font-headline-lg text-2xl font-bold text-[#0F172A] tracking-tight">
                    Premium Oil Service &amp; Inspection Packages
                  </h3>
                  <p className="text-slate-600">
                    Enjoy up to{" "}
                    <span className="text-[#2563EB] font-bold">
                      35% off complete maintenance bundles
                    </span>{" "}
                    including 5L manufacturer-certified synthetic oil and 4 OEM
                    filters (oil, air, cabin, fuel).
                  </p>
                </div>
                <div className="pt-space-lg relative z-10">
                  <a
                    className="h-11 px-space-md bg-[#2563EB] hover:bg-blue-600 text-white font-label-caps text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors font-semibold rounded-lg"
                    href="#workshop"
                  >
                    <span>View Service Bundles</span>
                    <span className="material-symbols-outlined text-[18px]">
                      arrow_forward
                    </span>
                  </a>
                </div>
                <div className="absolute -right-8 -bottom-8 w-48 h-48 rounded-full bg-slate-100 opacity-60 pointer-events-none" />
              </div>

              <div className="bg-[#1E293B] text-white border border-slate-700 rounded-xl p-space-xl relative overflow-hidden flex flex-col justify-between shadow-md">
                <div className="space-y-space-sm max-w-md relative z-10">
                  <span className="inline-block px-3 py-1 bg-[#2563EB] text-white rounded-lg font-label-caps text-[11px] uppercase tracking-wider font-semibold">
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
                    className="h-11 px-space-md bg-[#2563EB] hover:bg-blue-600 text-white font-label-caps text-xs uppercase tracking-wider inline-flex items-center gap-2 transition-colors font-semibold rounded-lg"
                    href="#catalogue"
                  >
                    <span>Upgrade Braking Systems</span>
                    <span className="material-symbols-outlined text-[18px]">
                      speed
                    </span>
                  </a>
                </div>
                <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-blue-900/20 to-transparent pointer-events-none" />
              </div>
            </div>
          </section>

          {/* SECTION 06: WHY CHOOSE US */}
          <section className="w-full bg-white py-space-xl border-y border-slate-200">
            <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop">
              <div className="text-center max-w-2xl mx-auto mb-space-xl space-y-space-xs">
                <span className="font-label-caps text-[11px] uppercase tracking-widest text-[#2563EB] font-bold">
                  AutoParts Excellence
                </span>
                <h2 className="font-headline-lg text-3xl text-[#0F172A] font-bold tracking-tight">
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
                    className="bg-[#F8FAFC] border border-slate-200 p-space-md rounded-lg flex flex-col space-y-space-xs shadow-sm"
                  >
                    <div className="w-10 h-10 rounded bg-[#2563EB] text-white flex items-center justify-center mb-1">
                      <span className="material-symbols-outlined text-[20px]">
                        {item.icon}
                      </span>
                    </div>
                    <h4 className="font-headline-sm text-base font-bold text-[#0F172A]">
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
                <div className="inline-flex items-center gap-space-xs px-2.5 py-1 bg-blue-50 border border-blue-200 rounded text-[#2563EB] font-label-caps text-[11px] tracking-widest uppercase mb-space-xs font-semibold">
                  Customer Trust
                </div>
                <h2 className="font-headline-lg text-3xl text-[#0F172A] font-bold tracking-tight">
                  Verified Driver Reviews
                </h2>
              </div>

              <div className="flex items-center gap-space-md bg-white border border-slate-200 p-space-sm px-space-md rounded-lg shadow-sm">
                <div className="font-headline-lg text-2xl font-bold text-[#0F172A] leading-none font-mono">
                  4.8
                  <span className="text-slate-500 text-base font-normal">
                    /5
                  </span>
                </div>
                <div className="text-left text-[12px] text-slate-600">
                  <div className="flex text-[#2563EB]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span
                        key={i}
                        className="material-symbols-outlined text-[16px]"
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
                      <div className="flex text-[#2563EB]">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <span
                            key={i}
                            className="material-symbols-outlined text-[16px]"
                          >
                            star
                          </span>
                        ))}
                      </div>
                      <span className="font-label-caps text-[11px] text-slate-400">
                        {review.dateLabel}
                      </span>
                    </div>
                    <p className="text-sm text-[#0F172A] leading-relaxed italic">
                      {review.quote}
                    </p>
                  </div>

                  <div className="pt-space-md flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-headline-md text-base font-bold text-[#2563EB]">
                      {review.initial}
                    </div>
                    <div>
                      <h5 className="font-headline-sm text-sm font-bold text-[#0F172A]">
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
            <div className="bg-[#1E293B] text-white rounded-2xl p-space-xl relative overflow-hidden shadow-xl border border-slate-700">
              <div className="max-w-2xl relative z-10 space-y-space-md">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur rounded-lg text-blue-300 font-label-caps text-[11px] uppercase tracking-wider border border-white/10">
                  <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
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
                      value={newsletterEmail}
                      onChange={(e) => setNewsletterEmail(e.target.value)}
                      className="h-12 px-4 bg-[#0F172A] border border-slate-700 text-white placeholder:text-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB] flex-1 rounded-lg"
                      placeholder="Enter your business or personal email..."
                      required
                      type="email"
                    />
                    <button
                      className="h-12 px-space-lg bg-[#2563EB] hover:bg-blue-600 text-white font-label-caps text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 whitespace-nowrap shadow-sm font-semibold rounded-lg cursor-pointer"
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
      <footer className="w-full bg-[#1E293B] text-slate-300 pt-space-xl pb-space-lg border-t border-slate-700/80">
        <div className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-tablet lg:px-margin-desktop">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-space-xl pb-space-xl border-b border-slate-700">
            <div className="lg:col-span-2 space-y-space-md">
              <div className="flex items-center gap-space-sm">
                <div className="w-9 h-9 bg-[#2563EB] flex items-center justify-center rounded-lg relative overflow-hidden">
                  <span className="font-headline-md text-lg text-white font-bold tracking-tighter">
                    AP
                  </span>
                  <div className="absolute bottom-0 right-0 w-2 h-2 bg-blue-300" />
                </div>
                <span className="font-headline-md text-xl tracking-tight text-white font-bold">
                  AutoParts<span className="text-[#2563EB]">.fr</span>
                </span>
              </div>
              <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
                European distributor of certified genuine OEM components and
                tier-one automotive manufacturers. Dedicated to precision
                engineering and road reliability.
              </p>
              <div className="flex items-center gap-space-sm pt-space-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#0F172A] border border-slate-700 text-slate-200 font-label-caps text-[11px] uppercase tracking-wider rounded-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                  100% OEM Certified
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#0F172A] border border-slate-700 text-slate-200 font-label-caps text-[11px] uppercase tracking-wider rounded-lg">
                  <span className="material-symbols-outlined text-[13px] text-[#2563EB]">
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
                <li className="hover:text-[#2563EB] transition-colors cursor-pointer">
                  High Performance Braking
                </li>
                <li className="hover:text-[#2563EB] transition-colors cursor-pointer">
                  Engine &amp; Timing Systems
                </li>
                <li className="hover:text-[#2563EB] transition-colors cursor-pointer">
                  Filtration &amp; Service Kits
                </li>
                <li className="hover:text-[#2563EB] transition-colors cursor-pointer">
                  Suspension &amp; Road Handling
                </li>
                <li className="hover:text-[#2563EB] transition-colors cursor-pointer">
                  Exhaust &amp; Emission Controls
                </li>
                <li className="hover:text-[#2563EB] transition-colors cursor-pointer">
                  Lighting &amp; Electronics
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-headline-sm text-white mb-space-md uppercase tracking-wider text-[12px] font-semibold">
                Official Marques
              </h4>
              <ul className="space-y-space-sm text-sm">
                <li className="hover:text-[#2563EB] transition-colors cursor-pointer">
                  BMW Group &amp; M Performance
                </li>
                <li className="hover:text-[#2563EB] transition-colors cursor-pointer">
                  Peugeot &amp; Stellantis
                </li>
                <li className="hover:text-[#2563EB] transition-colors cursor-pointer">
                  Renault &amp; Alpine OEM
                </li>
                <li className="hover:text-[#2563EB] transition-colors cursor-pointer">
                  Mercedes-Benz &amp; AMG
                </li>
                <li className="hover:text-[#2563EB] transition-colors cursor-pointer">
                  Volkswagen &amp; Audi Sport
                </li>
                <li className="hover:text-[#2563EB] transition-colors cursor-pointer">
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
                  className="w-full h-10 px-space-sm bg-[#0F172A] border border-slate-700 text-white placeholder:text-slate-500 text-sm rounded-lg focus:outline-none focus:border-[#2563EB]"
                  placeholder="Your email address..."
                  type="email"
                />
                <button
                  type="button"
                  onClick={() => setNewsletterSubscribed(true)}
                  className="w-full h-10 bg-[#2563EB] hover:bg-blue-600 text-white font-label-caps text-xs uppercase tracking-wider rounded-lg transition-colors flex items-center justify-center gap-space-xs font-semibold cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">
                    send
                  </span>
                  Join the Circle
                </button>
              </div>
            </div>
          </div>

          <div className="pt-space-lg flex flex-col md:flex-row items-center justify-between gap-space-md text-sm text-slate-400">
            <div className="flex flex-wrap items-center gap-space-md font-label-caps text-[11px] uppercase tracking-wider text-slate-400">
              <span className="flex items-center gap-1 text-slate-300">
                <span className="material-symbols-outlined text-[14px] text-[#2563EB]">
                  verified_user
                </span>
                100% SSL Secure Checkout
              </span>
              <span>•</span>
              <span>Credit Card</span>
              <span>•</span>
              <span>Visa / Mastercard</span>
              <span>•</span>
              <span>Apple Pay</span>
              <span>•</span>
              <span>PayPal</span>
              <span>•</span>
              <span>Interest-Free Financing</span>
            </div>
            <div className="flex items-center gap-space-lg text-[12px]">
              <a className="hover:text-white transition-colors" href="#">
                Legal Notice
              </a>
              <a className="hover:text-white transition-colors" href="#">
                Terms &amp; Conditions
              </a>
              <a className="hover:text-white transition-colors" href="#">
                Privacy Policy
              </a>
              <span>© 2025 AutoParts International. All rights reserved.</span>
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
    </>
  );
}
