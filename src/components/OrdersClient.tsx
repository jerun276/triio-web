"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SubpageHeader } from "./SubpageHeader";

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
  pending_payment: "bg-amber-50 text-amber-700 border-amber-200",
  paid: "bg-blue-50 text-blue-700 border-blue-200",
  shipped: "bg-[#F0EDFF] text-[#6954D9] border-[#8270F5]/30",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-rose-50 text-rose-700 border-rose-200",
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
    <div className="min-h-screen bg-[#F8FAFC] text-[#022457]">
      <SubpageHeader active="orders" />

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center px-2.5 py-1 rounded bg-[#F0EDFF] border border-[#8270F5]/30 text-[#6954D9] font-label-caps text-[11px] uppercase tracking-widest font-semibold mb-1.5">
              ORDER MANAGEMENT
            </div>
            <h1 className="font-headline-lg text-3xl font-bold text-[#022457] tracking-tight">
              My Orders
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/account"
              className="h-9 px-3.5 rounded-lg bg-white border border-slate-200 hover:border-[#8270F5] text-xs font-label-caps uppercase text-slate-700 flex items-center"
            >
              Disputes &amp; Inbox
            </Link>
            <button
              type="button"
              onClick={() => void refreshOrders()}
              className="h-9 px-3.5 rounded-lg bg-white border border-slate-200 hover:border-[#11B7A3] text-xs font-label-caps uppercase text-slate-700 cursor-pointer"
            >
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-sm">
            {error}
          </div>
        )}
        {disputeMessage && (
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm">
            {disputeMessage}
          </div>
        )}

        {loading ? (
          <p className="text-slate-500 text-sm font-label-caps">Loading orders...</p>
        ) : orders.length === 0 && !error ? (
          <div className="p-10 rounded-xl border border-slate-200 bg-white text-center space-y-3 shadow-sm">
            <p className="text-slate-600">You have no orders yet.</p>
            <Link
              href="/"
              className="inline-block px-5 py-2.5 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase tracking-wider font-semibold"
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
                "bg-slate-100 text-slate-700 border-slate-200";

              return (
                <article
                  key={order.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <div>
                      <div className="font-label-caps text-xs text-slate-500">
                        Order{" "}
                        <code className="font-bold text-[#022457]">{order.id}</code>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Placed {new Date(order.created_at).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-label-caps text-[11px] uppercase font-semibold px-2.5 py-1 rounded-full border ${badgeClass}`}
                      >
                        {order.status.replaceAll("_", " ")}
                      </span>
                      <span className="font-headline-md text-lg font-bold text-[#022457]">
                        {formatPrice(order.total_cents, order.currency)}
                      </span>
                    </div>
                  </div>

                  <ul className="space-y-2 text-sm">
                    {order.items.map((item) => (
                      <li
                        key={item.listing_id}
                        className="flex justify-between text-[#022457] font-medium"
                      >
                        <span>{item.title}</span>
                        <span className="font-label-caps text-xs font-semibold">
                          {formatPrice(item.price_cents, order.currency)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {order.discount_cents > 0 && (
                    <div className="font-label-caps text-xs text-[#11B7A3] font-semibold">
                      Discount ({order.discount_code}): -
                      {formatPrice(order.discount_cents, order.currency)}
                    </div>
                  )}

                  <div className="text-xs text-slate-500">
                    Ship to: {order.shipping_address.name}, {order.shipping_address.line1},{" "}
                    {order.shipping_address.postal_code} {order.shipping_address.city} (
                    {order.shipping_address.country})
                  </div>

                  {order.tracking_number && (
                    <div className="text-xs text-slate-600">
                      Tracking #:{" "}
                      <code className="font-label-caps font-semibold text-[#8270F5]">
                        {order.tracking_number}
                      </code>
                    </div>
                  )}

                  {payUrl && (
                    <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs flex items-center justify-between gap-2 text-[#022457]">
                      <span>Checkout session ready:</span>
                      <a
                        href={payUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#8270F5] underline font-semibold"
                      >
                        Complete payment
                      </a>
                    </div>
                  )}

                  {tracking && (
                    <div className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2 text-xs">
                      <div className="font-label-caps font-semibold text-[#022457]">
                        {tracking.carrier} — {tracking.status} ({tracking.tracking_number})
                      </div>
                      {tracking.events.length === 0 ? (
                        <div className="text-slate-500">No carrier events yet.</div>
                      ) : (
                        <ul className="space-y-1.5 text-slate-600">
                          {tracking.events.map((ev, idx) => (
                            <li key={idx}>
                              <span className="text-slate-500 font-label-caps text-[11px]">
                                {new Date(ev.occurred_at).toLocaleString()}
                              </span>{" "}
                              — <strong className="text-[#022457]">{ev.type}</strong>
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
                          className="px-4 py-2 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase font-semibold cursor-pointer disabled:opacity-50"
                        >
                          Pay now
                        </button>
                        <button
                          type="button"
                          disabled={busyId === order.id}
                          onClick={() => void handleAction(order.id, "cancel")}
                          className="px-4 py-2 rounded-full border border-rose-300 text-rose-600 hover:bg-rose-50 font-label-caps text-xs uppercase font-semibold cursor-pointer disabled:opacity-50"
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
                          className="px-4 py-2 rounded-full border border-slate-300 bg-[#F8FAFC] hover:border-[#8270F5] text-[#022457] font-label-caps text-xs uppercase font-semibold cursor-pointer"
                        >
                          View tracking
                        </button>
                      )}

                    {order.status === "shipped" && (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => void handleAction(order.id, "confirm-delivery")}
                        className="px-4 py-2 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase font-semibold cursor-pointer disabled:opacity-50"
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
                          className="px-4 py-2 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase font-semibold cursor-pointer"
                        >
                          Leave review
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDisputeOrderId(disputeOrderId === order.id ? null : order.id);
                            setDisputeMessage(null);
                          }}
                          className="px-4 py-2 rounded-full border border-amber-300 bg-amber-50 text-amber-700 hover:border-amber-400 font-label-caps text-xs uppercase font-semibold cursor-pointer"
                        >
                          Open dispute
                        </button>
                      </>
                    )}
                  </div>

                  {reviewOrderId === order.id && (
                    <form
                      className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2.5 text-xs"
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
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-[#022457]"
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
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-[#022457]"
                      />
                      <button
                        type="submit"
                        disabled={busyId === order.id}
                        className="px-4 py-2 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps uppercase font-semibold cursor-pointer"
                      >
                        Submit review
                      </button>
                    </form>
                  )}

                  {disputeOrderId === order.id && (
                    <form
                      className="p-4 rounded-xl bg-[#F8FAFC] border border-slate-200 space-y-2.5 text-xs"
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
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-[#022457]"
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
                        className="w-full px-3 py-2 rounded-lg bg-white border border-slate-200 text-[#022457]"
                      />
                      <button
                        type="submit"
                        disabled={busyId === order.id}
                        className="px-4 py-2 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps uppercase font-semibold cursor-pointer"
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
