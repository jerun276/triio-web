"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AuthModal, type AuthUser } from "./AuthModal";
import { CartDrawer, type CartItem } from "./CartDrawer";
import { ThriioNavbar } from "./ThriioNavbar";

export function BecomeSellerClient() {
  const router = useRouter();
  const [lang, setLang] = useState<"EN" | "FR">("EN");

  const [garageName, setGarageName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [district, setDistrict] = useState("");
  const [phone, setPhone] = useState("");
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const [user, setUser] = useState<AuthUser | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("register");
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

  function handleCreateSeller(e: FormEvent) {
    e.preventDefault();
    if (!user) {
      setAuthMode("register");
      setAuthOpen(true);
      setSubmittedMsg(
        "Please create or sign into your account first to complete garage onboarding."
      );
      return;
    }
    setSubmittedMsg(
      `Thanks! "${garageName}" details received. Redirecting you to the Seller Portal...`
    );
    window.setTimeout(() => router.push("/seller"), 1200);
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

      {/* Split Dark Hero */}
      <section className="relative bg-[#080D24] text-white overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[58%] opacity-45"
          style={{
            backgroundImage: "url('/hero-car.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#080D24] via-[#080D24]/92 to-[#080D24]/55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-[30%] w-80 h-80 rounded-full bg-[#5B3DF5]/35 blur-[100px]"
        />

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-slate-200">
              <span className="material-symbols-outlined text-[16px] text-[#8270F5]">
                storefront
              </span>
              For Garages &amp; Parts Sellers
            </span>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1]">
              Become a Seller on{" "}
              <span className="bg-gradient-to-r from-[#8B7BFF] via-[#7C5CFC] to-[#11B7A3] bg-clip-text text-transparent">
                Thriio
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              List your automotive parts, reach more customers, and grow your
              garage business online with verified buyers and secure payouts.
            </p>

            <div className="flex flex-wrap gap-3">
              <a
                href="#register-garage"
                className="h-12 px-6 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-[0_8px_24px_rgba(91,61,245,0.4)]"
              >
                <span className="material-symbols-outlined text-[20px]">
                  storefront
                </span>
                Register Your Garage Now →
              </a>
              <a
                href="#how-it-works"
                className="h-12 px-6 rounded-full border border-white/25 bg-white/5 hover:bg-white/15 text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">
                  play_circle
                </span>
                Watch How It Works
              </a>
            </div>

            <div className="pt-4 grid grid-cols-3 gap-4 max-w-lg border-t border-white/15">
              <div>
                <p className="text-xl font-extrabold text-white">10K+</p>
                <p className="text-xs text-slate-400">Active Buyers</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-white">100K+</p>
                <p className="text-xs text-slate-400">Parts Listings</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-white">Grow Faster</p>
                <p className="text-xs text-slate-400">More Sales &amp; Visibility</p>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div id="register-garage" className="lg:col-span-5">
            <form
              onSubmit={handleCreateSeller}
              className="bg-white text-[#0F172A] rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.45)] p-6 sm:p-8 space-y-4"
            >
              <div className="space-y-1">
                <h2 className="text-xl font-extrabold flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#5B3DF5] text-[24px]">
                    storefront
                  </span>
                  Register Your Garage
                </h2>
                <p className="text-xs text-slate-500">
                  Join Thriio and start selling automotive parts today.
                </p>
              </div>

              {submittedMsg && (
                <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-3.5 py-2.5 text-xs text-[#5B3DF5] font-medium">
                  {submittedMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Garage / Business Name *
                </label>
                <input
                  type="text"
                  required
                  value={garageName}
                  onChange={(e) => setGarageName(e.target.value)}
                  placeholder="Enter garage name"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#5B3DF5] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Business Type *
                </label>
                <select
                  required
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#5B3DF5] focus:bg-white"
                >
                  <option value="">Select business type</option>
                  <option value="garage">Garage / Workshop</option>
                  <option value="retailer">Parts Retailer</option>
                  <option value="distributor">Distributor / Importer</option>
                  <option value="breaker">Auto Salvage / Breaker</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Location (District / City) *
                </label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Jaffna, Colombo, Paris"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#5B3DF5] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+94 77 123 4567"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#5B3DF5] focus:bg-white"
                />
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 text-white text-sm font-bold shadow-[0_8px_22px_rgba(91,61,245,0.35)] cursor-pointer"
              >
                Create Seller Account →
              </button>

              <p className="text-[11px] text-center text-slate-500">
                Already a seller?{" "}
                <Link href="/seller" className="text-[#5B3DF5] font-semibold hover:underline">
                  Open Seller Portal
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* Why Sell + How It Works */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-12 space-y-12">
        <section className="space-y-5">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            Why Sell on <span className="text-[#5B3DF5]">Thriio?</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: "track_changes", title: "Reach More Customers", desc: "Get visibility across thousands of active buyers searching daily." },
              { icon: "layers", title: "List & Manage Easily", desc: "Add parts, update stock, and track orders in one place." },
              { icon: "verified_user", title: "Trusted & Secure", desc: "Verified garages, buyer protection, and reliable payouts." },
              { icon: "trending_up", title: "Grow Your Business", desc: "Increase sales and build your garage brand online." },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2.5 shadow-[0_2px_12px_rgba(2,36,87,0.03)]"
              >
                <div className="w-11 h-11 rounded-xl bg-[#F1F0FF] text-[#5B3DF5] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[24px]">
                    {item.icon}
                  </span>
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="space-y-5">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0F172A]">
            How to Get Started?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: "1. Register", icon: "person_add", desc: "Create your garage account with basic details." },
              { step: "2. Verify", icon: "storefront", desc: "Confirm your business and garage information." },
              { step: "3. List Products", icon: "inventory_2", desc: "Add your parts with photos, price, and stock." },
              { step: "4. Start Selling", icon: "rocket_launch", desc: "Receive orders and grow your garage business." },
            ].map((s) => (
              <div
                key={s.step}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col items-center text-center gap-2.5"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#F1F0FF] text-[#5B3DF5] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[26px]">
                    {s.icon}
                  </span>
                </div>
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  {s.step}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Bottom Trust Footer Bar */}
      <footer
        id="footer"
        className="bg-[#080D24] text-slate-200 border-t border-white/10"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center justify-center gap-6">
            <span className="inline-flex items-center gap-2">
              <span className="material-symbols-outlined text-[#8270F5] text-[18px]">
                verified_user
              </span>
              Verified Garages
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="material-symbols-outlined text-[#11B7A3] text-[18px]">
                handshake
              </span>
              Trusted Platform
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="material-symbols-outlined text-[#8270F5] text-[18px]">
                support_agent
              </span>
              Dedicated Support
            </span>
          </div>
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/triio-logo-dark.svg"
              alt="Thriio"
              className="h-6 w-auto object-contain"
            />
            <span className="text-slate-400">
              Right Parts. Smarter Connections.
            </span>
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
    </div>
  );
}
