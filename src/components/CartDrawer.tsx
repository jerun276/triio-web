"use client";

import { useState, type FormEvent } from "react";
import { PartImage } from "./PartImage";

export interface CartItem {
  listing_id: string;
  added_at: string;
  available: boolean;
  listing: {
    id: string;
    title: string;
    price_cents: number | null;
    currency: string;
    condition: string | null;
    cover_photo_url: string | null;
  } | null;
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  totalCents: number;
  currency: string;
  isAuthenticated: boolean;
  onRequireAuth: () => void;
  onRemoveItem: (listingId: string) => Promise<void>;
  onCheckoutSuccess: () => Promise<void>;
}

export function CartDrawer({
  open,
  onClose,
  items,
  totalCents,
  currency,
  isAuthenticated,
  onRequireAuth,
  onRemoveItem,
  onCheckoutSuccess,
}: CartDrawerProps) {
  const [name, setName] = useState("");
  const [line1, setLine1] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("FR");
  const [phone, setPhone] = useState("");
  const [discountCode, setDiscountCode] = useState("");
  const [quote, setQuote] = useState<{ discount_cents: number; total_cents: number } | null>(null);
  const [quoteMsg, setQuoteMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!open) return null;

  const displayTotalCents = quote ? quote.total_cents : totalCents;

  async function handleQuote() {
    if (!discountCode.trim() || totalCents <= 0) return;
    setQuoteMsg(null);
    setQuote(null);
    try {
      const res = await fetch("/api/promotions/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: discountCode.trim(),
          subtotal_cents: totalCents,
          currency,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setQuoteMsg(data.error || "Unable to validate discount code");
        return;
      }
      if (data.valid) {
        setQuote({ discount_cents: data.discount_cents, total_cents: data.total_cents });
        setQuoteMsg(`Discount applied: -${(data.discount_cents / 100).toFixed(2)} ${currency}`);
      } else {
        setQuoteMsg(data.reason || "Invalid discount code");
      }
    } catch {
      setQuoteMsg("Unable to validate discount code");
    }
  }

  async function handleCheckout(e: FormEvent) {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth();
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shipping_address: {
            name,
            line1,
            city,
            postal_code: postalCode,
            country: country.toUpperCase(),
            ...(phone.trim() ? { phone: phone.trim() } : {}),
          },
          ...(discountCode.trim() ? { discount_code: discountCode.trim() } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Checkout failed");
        return;
      }

      await onCheckoutSuccess();
      if (data.payment?.checkout_url) {
        window.open(data.payment.checkout_url, "_blank", "noopener,noreferrer");
      }
      setSuccessMsg(
        `Order created (${data.orders?.length ?? 1} order).${data.payment?.checkout_url ? " Payment link opened." : ""}`
      );
    } catch {
      setError("Network error during checkout.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex justify-end bg-[#022457]/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl border-l border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#011B43] text-white border-b border-slate-700">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#8270F5] text-[20px]">
              shopping_cart
            </span>
            <span className="font-label-caps text-xs uppercase tracking-wider">
              Your Cart ({items.length})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {!isAuthenticated && (
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-sm text-[#022457] space-y-2">
              <p className="font-semibold">Sign in to sync your cart &amp; checkout</p>
              <button
                type="button"
                onClick={onRequireAuth}
                className="px-4 py-2 bg-[#8270F5] text-white font-label-caps text-xs uppercase rounded-lg cursor-pointer"
              >
                Sign In / Register
              </button>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs">
              {successMsg}
            </div>
          )}

          {items.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">
              Your cart is empty.
            </p>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.listing_id}
                  className="flex items-center gap-3 p-3 border border-slate-200 rounded-xl bg-[#F7F8FC]"
                >
                  <div className="w-14 h-14 bg-white rounded-lg border border-slate-200 p-1 flex items-center justify-center shrink-0">
                    <PartImage
                      src={item.listing?.cover_photo_url || "/globe.svg"}
                      alt={item.listing?.title || "Part"}
                      className="max-h-full max-w-full object-contain"
                      iconSizeClass="text-[28px]"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#022457] truncate">
                      {item.listing?.title || "Unavailable listing"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.listing?.price_cents !== null &&
                      item.listing?.price_cents !== undefined
                        ? `${(item.listing.price_cents / 100).toFixed(2)} ${item.listing.currency}`
                        : "N/A"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.listing_id)}
                    className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                    aria-label="Remove item"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      delete
                    </span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {items.length > 0 && isAuthenticated && (
            <form onSubmit={handleCheckout} className="pt-4 border-t border-slate-200 space-y-3">
              <h4 className="font-label-caps text-xs uppercase tracking-wider text-[#022457] font-bold">
                Shipping Address
              </h4>
              <input
                id="checkout-name"
                name="name"
                autoComplete="name"
                aria-label="Full name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
              />
              <input
                id="checkout-line1"
                name="addressLine1"
                autoComplete="street-address"
                aria-label="Address line 1"
                required
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                placeholder="Address line 1"
                className="w-full h-10 px-3 border border-slate-300 rounded-lg text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  id="checkout-city"
                  name="city"
                  autoComplete="address-level2"
                  aria-label="City"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="h-10 px-3 border border-slate-300 rounded-lg text-sm"
                />
                <input
                  id="checkout-postal"
                  name="postalCode"
                  autoComplete="postal-code"
                  aria-label="Postal code"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Postal code"
                  className="h-10 px-3 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  id="checkout-country"
                  name="country"
                  autoComplete="country"
                  aria-label="Country code"
                  required
                  maxLength={2}
                  value={country}
                  onChange={(e) => setCountry(e.target.value.toUpperCase())}
                  placeholder="Country (FR)"
                  className="h-10 px-3 border border-slate-300 rounded-lg text-sm uppercase"
                />
                <input
                  id="checkout-phone"
                  name="phone"
                  autoComplete="tel"
                  aria-label="Phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone (optional)"
                  className="h-10 px-3 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="flex gap-2">
                <input
                  id="checkout-discount"
                  name="discountCode"
                  autoComplete="off"
                  aria-label="Discount code"
                  value={discountCode}
                  onChange={(e) => {
                    setDiscountCode(e.target.value);
                    setQuote(null);
                    setQuoteMsg(null);
                  }}
                  placeholder="Discount code (optional)"
                  className="flex-1 h-10 px-3 border border-slate-300 rounded-lg text-sm"
                />
                <button
                  type="button"
                  onClick={() => void handleQuote()}
                  disabled={!discountCode.trim()}
                  className="px-3 h-10 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {quoteMsg && (
                <p className={`text-xs ${quote ? "text-emerald-700" : "text-amber-700"}`}>
                  {quoteMsg}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full h-11 bg-[#8270F5] hover:bg-blue-600 disabled:opacity-60 text-white font-label-caps text-xs uppercase tracking-wider font-semibold rounded-lg cursor-pointer"
              >
                {submitting
                  ? "Processing..."
                  : `Checkout • ${(displayTotalCents / 100).toFixed(2)} ${currency}`}
              </button>
            </form>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-[#F7F8FC] flex items-center justify-between">
          <span className="font-label-caps text-xs uppercase text-slate-600">
            Total
          </span>
          <span className="font-headline-md text-lg font-bold text-[#022457]">
            {(displayTotalCents / 100).toFixed(2)} {currency}
          </span>
        </div>
      </div>
    </div>
  );
}
