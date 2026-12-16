"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface OrderItem {
  listing_id: string;
  title: string;
  price_cents: number;
}

interface OrderDto {
  id: string;
  status: string;
  items: OrderItem[];
  subtotal_cents: number;
  discount_cents: number;
  discount_code: string | null;
  total_cents: number;
  currency: string;
  shipping_address: {
    name: string;
    line1: string;
    line2: string | null;
    city: string;
    postal_code: string;
    country: string;
    phone: string | null;
  };
  tracking_number: string | null;
  cancel_reason: string | null;
  created_at: string;
  paid_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
}

interface ShipmentTracking {
  id: string;
  order_id: string;
  carrier: string;
  tracking_number: string;
  status: string;
  events: Array<{
    type: string;
    occurred_at: string;
    description: string | null;
  }>;
}

const STATUS_COLORS: Record<string, string> = {
  pending_payment: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  paid: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  shipped: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  delivered: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  cancelled: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

function formatPrice(cents: number, currency: string) {
  const symbol = currency === "USD" ? "$" : "€";
  return `${symbol}${(cents / 100).toFixed(2)}`;
}

export function OrdersClient() {
  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [trackingByOrder, setTrackingByOrder] = useState<
    Record<string, ShipmentTracking>
  >({});
  const [paymentLinks, setPaymentLinks] = useState<Record<string, string>>({});
  const [disputeOrderId, setDisputeOrderId] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState("not_as_described");
  const [disputeDesc, setDisputeDesc] = useState("");
  const [disputeMessage, setDisputeMessage] = useState<string | null>(null);
  const [reviewOrderId, setReviewOrderId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState("5");
  const [reviewComment, setReviewComment] = useState("");

  async function refreshOrders() {
    setError(null);
    try {
      const res = await fetch("/api/orders");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          res.status === 401
            ? "Please sign in on the storefront to view your orders."
            : data.error || "Failed to load orders"
        );
        return;
      }
      setOrders(data.items ?? []);
    } catch {
      setError("Unable to reach orders service.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/orders")
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!active) return;
        if (!res.ok) {
          setError(
            res.status === 401
              ? "Please sign in on the storefront to view your orders."
              : data.error || "Failed to load orders"
          );
          return;
        }
        setOrders(data.items ?? []);
      })
      .catch(() => {
        if (active) setError("Unable to reach orders service.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleAction(orderId: string, action: "cancel" | "confirm-delivery") {
    setBusyId(orderId);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/${action}`, {
        method: "POST",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Action failed");
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data : o)));
    } finally {
      setBusyId(null);
    }
  }

  async function handlePay(orderId: string) {
    setBusyId(orderId);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/pay`, { method: "POST" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to start payment");
        return;
      }
      if (data.checkout_url) {
        setPaymentLinks((prev) => ({ ...prev, [orderId]: data.checkout_url }));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleTracking(orderId: string) {
    setBusyId(orderId);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/tracking`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Tracking unavailable");
        return;
      }
      setTrackingByOrder((prev) => ({ ...prev, [orderId]: data }));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#022457] text-slate-100">
      <header className="border-b border-slate-800 bg-[#022457]/90 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="text-sm font-semibold text-slate-200 hover:text-white flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px] text-[#8270F5]">
              arrow_back
            </span>
            Back to Storefront
          </Link>
          <h1 className="text-base font-bold tracking-wide uppercase">
            My Orders
          </h1>
          <div className="flex items-center gap-2">
            <Link
              href="/account"
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 hover:border-[#8270F5]"
            >
              Disputes &amp; Inbox
            </Link>
            <button
              type="button"
              onClick={() => void refreshOrders()}
              className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 hover:border-[#8270F5] cursor-pointer"
            >
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {error && (
          <div className="p-4 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-200 text-sm">
            {error}
          </div>
        )}
        {disputeMessage && (
          <div className="p-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-200 text-sm">
            {disputeMessage}
          </div>
        )}

        {loading ? (
          <p className="text-slate-400 text-sm">Loading orders...</p>
        ) : orders.length === 0 && !error ? (
          <div className="p-8 rounded-xl border border-slate-800 bg-[#011B43] text-center space-y-3">
            <p className="text-slate-300">You have no orders yet.</p>
            <Link
              href="/"
              className="inline-block px-4 py-2 rounded-lg bg-[#8270F5] text-white text-sm font-semibold"
            >
              Browse parts
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const tracking = trackingByOrder[order.id];
              const payUrl = paymentLinks[order.id];
              const badgeClass =
                STATUS_COLORS[order.status] ??
                "bg-slate-700 text-slate-200 border-slate-600";

              return (
                <article
                  key={order.id}
                  className="rounded-xl border border-slate-800 bg-[#011B43] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700/60 pb-3">
                    <div>
                      <div className="text-xs text-slate-400">
                        Order <code className="text-slate-200">{order.id}</code>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        Placed {new Date(order.created_at).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${badgeClass}`}
                      >
                        {order.status.replaceAll("_", " ")}
                      </span>
                      <span className="text-base font-bold text-white">
                        {formatPrice(order.total_cents, order.currency)}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2 text-sm">
                    {order.items.map((item) => (
                      <li
                        key={item.listing_id}
                        className="flex justify-between text-slate-200"
                      >
                        <span>{item.title}</span>
                        <span>{formatPrice(item.price_cents, order.currency)}</span>
                      </li>
                    ))}
                  </ul>

                  {order.discount_cents > 0 && (
                    <div className="text-xs text-emerald-400">
                      Discount ({order.discount_code}): -
                      {formatPrice(order.discount_cents, order.currency)}
                    </div>
                  )}

                  <div className="text-xs text-slate-400">
                    Ship to: {order.shipping_address.name}, {order.shipping_address.line1},{" "}
                    {order.shipping_address.postal_code} {order.shipping_address.city} (
                    {order.shipping_address.country})
                  </div>

                  {order.tracking_number && (
                    <div className="text-xs text-slate-300">
                      Tracking #:{" "}
                      <code className="text-blue-300">{order.tracking_number}</code>
                    </div>
                  )}

                  {payUrl && (
                    <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/30 text-xs flex items-center justify-between gap-2">
                      <span>Checkout session ready:</span>
                      <a
                        href={payUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-300 underline font-semibold"
                      >
                        Complete payment
                      </a>
                    </div>
                  )}

                  {tracking && (
                    <div className="p-3 rounded-lg bg-[#022457] border border-slate-700 space-y-2 text-xs">
                      <div className="font-semibold text-slate-200">
                        {tracking.carrier} — {tracking.status} ({tracking.tracking_number})
                      </div>
                      {tracking.events.length === 0 ? (
                        <div className="text-slate-400">No carrier events yet.</div>
                      ) : (
                        <ul className="space-y-1 text-slate-300">
                          {tracking.events.map((ev, idx) => (
                            <li key={idx}>
                              <span className="text-slate-400">
                                {new Date(ev.occurred_at).toLocaleString()}
                              </span>{" "}
                              — <strong>{ev.type}</strong>
                              {ev.description ? `: ${ev.description}` : ""}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2 pt-1">
                    {order.status === "pending_payment" && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() => void handlePay(order.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#8270F5] hover:bg-blue-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          Pay now
                        </button>
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() => void handleAction(order.id, "cancel")}
                          className="px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-300 hover:bg-rose-500/10 text-xs font-semibold cursor-pointer disabled:opacity-50"
                        >
                          Cancel order
                        </button>
                      </>
                    )}

                    {(order.status === "shipped" || order.status === "delivered") &&
                      order.tracking_number && (
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() => void handleTracking(order.id)}
                          className="px-3 py-1.5 rounded-lg border border-slate-700 hover:border-[#8270F5] text-slate-200 text-xs font-semibold cursor-pointer"
                        >
                          View tracking
                        </button>
                      )}

                    {order.status === "shipped" && (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => void handleAction(order.id, "confirm-delivery")}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                      >
                        Confirm delivery
                      </button>
                    )}

                    {order.status === "delivered" && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setReviewOrderId(reviewOrderId === order.id ? null : order.id);
                            setDisputeMessage(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-[#8270F5] hover:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                        >
                          Leave review
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDisputeOrderId(disputeOrderId === order.id ? null : order.id);
                            setDisputeMessage(null);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 text-xs font-semibold cursor-pointer"
                        >
                          Open dispute
                        </button>
                      </>
                    )}
                  </div>

                  {reviewOrderId === order.id && (
                    <form
                      className="p-3 rounded-lg bg-[#022457] border border-slate-700 space-y-2 text-xs"
                      onSubmit={(e) => {
                        e.preventDefault();
                        setBusyId(order.id);
                        setError(null);
                        void fetch(`/api/orders/${order.id}/review`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            rating: Number(reviewRating),
                            comment: reviewComment.trim(),
                          }),
                        })
                          .then(async (res) => {
                            const data = await res.json().catch(() => ({}));
                            if (!res.ok) {
                              setError(data.error || "Unable to submit review");
                              return;
                            }
                            setReviewOrderId(null);
                            setReviewComment("");
                            setDisputeMessage("Review submitted. Thank you!");
                          })
                          .finally(() => setBusyId(null));
                      }}
                    >
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded bg-[#011B43] border border-slate-700"
                      >
                        <option value="5">5 Stars — Excellent</option>
                        <option value="4">4 Stars — Good</option>
                        <option value="3">3 Stars — Average</option>
                        <option value="2">2 Stars — Poor</option>
                        <option value="1">1 Star — Bad</option>
                      </select>
                      <textarea
                        required
                        rows={2}
                        placeholder="Share your experience with this part..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded bg-[#011B43] border border-slate-700"
                      />
                      <button
                        type="submit"
                        disabled={busyId === order.id}
                        className="px-3 py-1.5 rounded bg-[#8270F5] text-white font-semibold cursor-pointer"
                      >
                        Submit review
                      </button>
                    </form>
                  )}

                  {disputeOrderId === order.id && (
                    <form
                      className="p-3 rounded-lg bg-[#022457] border border-slate-700 space-y-2 text-xs"
                      onSubmit={(e) => {
                        e.preventDefault();
                        setBusyId(order.id);
                        setError(null);
                        void fetch(`/api/orders/${order.id}/dispute`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            reason: disputeReason,
                            description: disputeDesc.trim(),
                          }),
                        })
                          .then(async (res) => {
                            const data = await res.json().catch(() => ({}));
                            if (!res.ok) {
                              setError(data.error || "Unable to open dispute");
                              return;
                            }
                            setDisputeOrderId(null);
                            setDisputeDesc("");
                            setDisputeMessage("Dispute opened. View it in Disputes & Inbox.");
                          })
                          .finally(() => setBusyId(null));
                      }}
                    >
                      <select
                        value={disputeReason}
                        onChange={(e) => setDisputeReason(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded bg-[#011B43] border border-slate-700"
                      >
                        <option value="not_as_described">Not as described</option>
                        <option value="wrong_part_fit">Wrong part fit</option>
                        <option value="damaged">Damaged</option>
                        <option value="not_received">Not received</option>
                        <option value="other">Other</option>
                      </select>
                      <textarea
                        required
                        rows={2}
                        placeholder="Describe the issue..."
                        value={disputeDesc}
                        onChange={(e) => setDisputeDesc(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded bg-[#011B43] border border-slate-700"
                      />
                      <button
                        type="submit"
                        disabled={busyId === order.id}
                        className="px-3 py-1.5 rounded bg-[#8270F5] text-white font-semibold cursor-pointer"
                      >
                        Submit dispute
                      </button>
                    </form>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
