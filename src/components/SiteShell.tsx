"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { AuthModal, type AuthUser } from "./AuthModal";
import { CartDrawer, type CartItem } from "./CartDrawer";
import { ThriioNavbar } from "./ThriioNavbar";

interface SiteShellProps {
  children: ReactNode;
}

export function SiteShell({ children }: SiteShellProps) {
  const [lang, setLang] = useState<"EN" | "FR">("EN");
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
      setCartTotalCents(
        typeof data.total_cents === "number" ? data.total_cents : 0
      );
      if (data.currency) setCartCurrency(data.currency);
    } catch {
      // ignore offline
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

      <div className="flex-1 flex flex-col">{children}</div>

      <footer className="bg-[#080D24] text-slate-300 border-t border-white/10">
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
    </div>
  );
}
