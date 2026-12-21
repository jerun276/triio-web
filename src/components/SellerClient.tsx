"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { toProxyMediaUrl } from "@/lib/backend";

type SellerTab = "listings" | "orders" | "payouts" | "requests" | "disputes";

interface SellerPartRequest {
  id: string;
  title?: string;
  description?: string;
  status: string;
  created_at?: string;
}

interface SellerDispute {
  id: string;
  order_id?: string;
  reason?: string;
  status: string;
  created_at?: string;
}

interface SellerListing {
  id: string;
  title: string;
  description: string;
  category_id: string | null;
  price_cents: number | null;
  currency: string;
  condition: "new" | "used" | "refurbished" | null;
  oem_number: string | null;
  fitment_model_ids: string[];
  photos: Array<{ id: string; url: string; position: number }>;
  status: string;
  updated_at: string;
}

interface AiSuggestion {
  id: string;
  field: string;
  value: string;
  confidence: number;
  decision: string;
}

interface SellerOrder {
  id: string;
  status: string;
  total_cents: number;
  currency: string;
  items: Array<{ listing_id: string; title: string; price_cents: number }>;
  shipping_address: { name: string; city: string; country: string };
  tracking_number: string | null;
  created_at: string;
}

interface SellerPayout {
  id: string;
  order_id: string;
  gross_cents: number;
  commission_cents: number;
  net_cents: number;
  currency: string;
  status: string;
  eligible_at: string;
  paid_at: string | null;
}

interface CategoryItem {
  id: string;
  name_en: string;
}

interface MakeItem {
  id: string;
  name: string;
}

interface ModelItem {
  id: string;
  name: string;
  year_from: number;
  year_to: number | null;
}

export function SellerClient() {
  const [tab, setTab] = useState<SellerTab>("listings");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [listings, setListings] = useState<SellerListing[]>([]);
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [payouts, setPayouts] = useState<SellerPayout[]>([]);
  const [requests, setRequests] = useState<SellerPartRequest[]>([]);
  const [disputes, setDisputes] = useState<SellerDispute[]>([]);
  const [offerDrafts, setOfferDrafts] = useState<Record<string, { priceEur: string; message: string }>>({});
  const [disputeReplies, setDisputeReplies] = useState<Record<string, string>>({});

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [makes, setMakes] = useState<MakeItem[]>([]);
  const [models, setModels] = useState<ModelItem[]>([]);
  const [selectedMake, setSelectedMake] = useState("");

  const [newTitle, setNewTitle] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPriceEur, setEditPriceEur] = useState("");
  const [editCondition, setEditCondition] = useState<"new" | "used" | "refurbished">("used");
  const [editOem, setEditOem] = useState("");
  const [editFitments, setEditFitments] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<AiSuggestion[]>([]);
  const [shipLabels, setShipLabels] = useState<Record<string, { tracking_number: string; label_url: string }>>({});

  const selectedListing = listings.find((l) => l.id === selectedId) ?? null;

  async function reloadSellerData() {
    setError(null);
    try {
      const [lRes, oRes, pRes, rRes, dRes] = await Promise.all([
        fetch("/api/seller/listings"),
        fetch("/api/seller/orders"),
        fetch("/api/seller/payouts"),
        fetch("/api/seller/requests"),
        fetch("/api/seller/disputes"),
      ]);
      if (lRes.status === 401 || lRes.status === 403) {
        setError("Sign in with a verified seller account to use the Seller Portal.");
        return;
      }
      if (lRes.ok) setListings(((await lRes.json()).items ?? []) as SellerListing[]);
      if (oRes.ok) setOrders(((await oRes.json()).items ?? []) as SellerOrder[]);
      if (pRes.ok) setPayouts(((await pRes.json()).items ?? []) as SellerPayout[]);
      if (rRes.ok) setRequests(((await rRes.json()).items ?? []) as SellerPartRequest[]);
      if (dRes.ok) setDisputes(((await dRes.json()).items ?? []) as SellerDispute[]);
    } catch {
      setError("Unable to reach seller services.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/seller/listings"),
      fetch("/api/seller/orders"),
      fetch("/api/seller/payouts"),
      fetch("/api/catalogue"),
    ])
      .then(async ([lRes, oRes, pRes, cRes]) => {
        if (!active) return;
        if (lRes.status === 401 || lRes.status === 403) {
          setError("Sign in with a verified seller account to use the Seller Portal.");
          return;
        }
        if (lRes.ok) setListings(((await lRes.json()).items ?? []) as SellerListing[]);
        if (oRes.ok) setOrders(((await oRes.json()).items ?? []) as SellerOrder[]);
        if (pRes.ok) setPayouts(((await pRes.json()).items ?? []) as SellerPayout[]);
        if (cRes.ok) {
          const catData = (await cRes.json()) as {
            makes?: MakeItem[];
            categories?: CategoryItem[];
          };
          setMakes(catData.makes ?? []);
          setCategories(catData.categories ?? []);
        }
      })
      .catch(() => {
        if (active) setError("Unable to reach seller services.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function selectListing(l: SellerListing) {
    setSelectedId(l.id);
    setEditTitle(l.title);
    setEditDesc(l.description);
    setEditCategory(l.category_id ?? "");
    setEditPriceEur(l.price_cents ? (l.price_cents / 100).toFixed(2) : "");
    setEditCondition(l.condition ?? "used");
    setEditOem(l.oem_number ?? "");
    setEditFitments(l.fitment_model_ids ?? []);
    setSuggestions([]);
    void fetch(`/api/seller/listings/${l.id}/ai-suggestions`)
      .then((r) => (r.ok ? r.json() : { suggestions: [] }))
      .then((d: { suggestions?: AiSuggestion[] }) => setSuggestions(d.suggestions ?? []));
  }

  async function handleCreateDraft(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const res = await fetch("/api/seller/listings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: newTitle.trim() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Unable to create draft");
      return;
    }
    setNewTitle("");
    await reloadSellerData();
    selectListing(data as SellerListing);
  }

  async function handleSaveDraft(e: FormEvent) {
    e.preventDefault();
    if (!selectedListing) return;
    setError(null);
    setNotice(null);
    const priceCents = Math.round(Number(editPriceEur) * 100);
    const res = await fetch(`/api/seller/listings/${selectedListing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editTitle.trim(),
        description: editDesc.trim(),
        ...(editCategory ? { category_id: editCategory } : {}),
        ...(priceCents > 0 ? { price_cents: priceCents } : {}),
        condition: editCondition,
        ...(editOem.trim() ? { oem_number: editOem.trim() } : {}),
        fitment_model_ids: editFitments,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Unable to save listing");
      return;
    }
    setNotice("Draft saved.");
    await reloadSellerData();
  }

  async function handlePhotoUpload(file: File) {
    if (!selectedListing) return;
    setError(null);
    const res = await fetch(`/api/seller/listings/${selectedListing.id}/photos`, {
      method: "POST",
      headers: { "Content-Type": file.type || "image/jpeg" },
      body: file,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Photo upload failed");
      return;
    }
    await reloadSellerData();
  }

  async function handleListingAction(id: string, action: "publish" | "unpublish" | "archive") {
    setError(null);
    setNotice(null);
    const res = await fetch(`/api/seller/listings/${id}/${action}`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || `Unable to ${action}`);
      return;
    }
    setNotice(`Listing ${action}ed.`);
    await reloadSellerData();
  }

  async function handleRequestAi() {
    if (!selectedListing) return;
    setError(null);
    const res = await fetch(`/api/seller/listings/${selectedListing.id}/ai-suggestions`, {
      method: "POST",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "AI suggestion request failed");
      return;
    }
    setNotice("AI analysis requested. Refreshing suggestions...");
    const latest = await fetch(`/api/seller/listings/${selectedListing.id}/ai-suggestions`);
    if (latest.ok) {
      const ld = (await latest.json()) as { suggestions?: AiSuggestion[] };
      setSuggestions(ld.suggestions ?? []);
    }
  }

  async function handleAiDecision(suggestionId: string, action: "accept" | "reject") {
    if (!selectedListing) return;
    const res = await fetch(
      `/api/seller/listings/${selectedListing.id}/ai-suggestions/${suggestionId}/decision`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      }
    );
    if (res.ok) {
      await reloadSellerData();
      const latest = await fetch(`/api/seller/listings/${selectedListing.id}/ai-suggestions`);
      if (latest.ok) {
        const ld = (await latest.json()) as { suggestions?: AiSuggestion[] };
        setSuggestions(ld.suggestions ?? []);
      }
    }
  }

  async function handleShipOrder(orderId: string) {
    setError(null);
    const res = await fetch(`/api/seller/orders/${orderId}/ship`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Unable to ship order");
      return;
    }
    setShipLabels((prev) => ({
      ...prev,
      [orderId]: { tracking_number: data.tracking_number, label_url: data.label_url },
    }));
    await reloadSellerData();
  }

  return (
    <div className="min-h-screen bg-[#022457] text-slate-100">
      <header className="border-b border-slate-800 bg-[#022457]/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="text-sm font-semibold text-slate-200 hover:text-white flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-[#8270F5]">arrow_back</span>
            Storefront
          </Link>
          <h1 className="text-base font-bold tracking-wide uppercase">Seller Portal</h1>
          <button
            type="button"
            onClick={() => void reloadSellerData()}
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 hover:border-[#8270F5] cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
          {(
            [
              ["listings", `Listings (${listings.length})`],
              ["orders", `Incoming Orders (${orders.length})`],
              ["payouts", `Payouts (${payouts.length})`],
              ["requests", `Part Requests (${requests.length})`],
              ["disputes", `Disputes (${disputes.length})`],
            ] as Array<[SellerTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                tab === id
                  ? "bg-[#8270F5] text-white"
                  : "bg-[#011B43] text-slate-300 hover:text-white border border-slate-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-4 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-200 text-sm">
            {error}
          </div>
        )}
        {notice && (
          <div className="p-4 rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-200 text-sm">
            {notice}
          </div>
        )}

        {loading ? (
          <p className="text-slate-400 text-sm">Loading seller workspace...</p>
        ) : (
          <>
            {tab === "listings" && (
              <div className="grid lg:grid-cols-2 gap-6 items-start">
                <div className="space-y-4">
                  <form onSubmit={handleCreateDraft} className="flex gap-2">
                    <input
                      required
                      placeholder="New part title..."
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg bg-[#011B43] border border-slate-700 text-sm"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#8270F5] text-white text-xs font-semibold cursor-pointer"
                    >
                      New Draft
                    </button>
                  </form>

                  <div className="space-y-2">
                    {listings.map((l) => (
                      <div
                        key={l.id}
                        className={`p-4 rounded-xl border ${
                          selectedId === l.id
                            ? "border-[#8270F5] bg-[#011B43]"
                            : "border-slate-800 bg-[#011B43]/70"
                        } flex justify-between items-center gap-3`}
                      >
                        <div>
                          <div className="text-sm font-semibold">{l.title}</div>
                          <div className="text-xs text-slate-400">
                            {l.status} • {l.price_cents ? `${(l.price_cents / 100).toFixed(2)} ${l.currency}` : "No price"} • {l.photos.length} photos
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => selectListing(l)}
                            className="text-xs px-2.5 py-1 rounded border border-slate-700 hover:border-[#8270F5] cursor-pointer"
                          >
                            Edit
                          </button>
                          {l.status === "draft" && (
                            <button
                              type="button"
                              onClick={() => void handleListingAction(l.id, "publish")}
                              className="text-xs px-2.5 py-1 rounded bg-emerald-600 text-white cursor-pointer"
                            >
                              Publish
                            </button>
                          )}
                          {l.status === "published" && (
                            <button
                              type="button"
                              onClick={() => void handleListingAction(l.id, "unpublish")}
                              className="text-xs px-2.5 py-1 rounded border border-amber-500/40 text-amber-300 cursor-pointer"
                            >
                              Unpublish
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedListing && (
                  <div className="p-5 rounded-xl border border-slate-800 bg-[#011B43] space-y-4">
                    <div className="flex justify-between items-center">
                      <h2 className="text-sm font-bold uppercase">Edit Listing ({selectedListing.status})</h2>
                      <button
                        type="button"
                        onClick={() => void handleListingAction(selectedListing.id, "archive")}
                        className="text-xs text-rose-300 hover:underline cursor-pointer"
                      >
                        Archive
                      </button>
                    </div>

                    <form onSubmit={handleSaveDraft} className="space-y-3 text-xs">
                      <input
                        required
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Title (min 5 chars)"
                        className="w-full px-3 py-2 rounded-lg bg-[#022457] border border-slate-700"
                      />
                      <textarea
                        rows={3}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Description (min 20 chars to publish)"
                        className="w-full px-3 py-2 rounded-lg bg-[#022457] border border-slate-700"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                          className="px-3 py-2 rounded-lg bg-[#022457] border border-slate-700"
                        >
                          <option value="">Select category</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>{c.name_en}</option>
                          ))}
                        </select>
                        <select
                          value={editCondition}
                          onChange={(e) => setEditCondition(e.target.value as "new" | "used" | "refurbished")}
                          className="px-3 py-2 rounded-lg bg-[#022457] border border-slate-700"
                        >
                          <option value="new">New</option>
                          <option value="used">Used</option>
                          <option value="refurbished">Refurbished</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          placeholder="Price (EUR)"
                          value={editPriceEur}
                          onChange={(e) => setEditPriceEur(e.target.value)}
                          className="px-3 py-2 rounded-lg bg-[#022457] border border-slate-700"
                        />
                        <input
                          placeholder="OEM number"
                          value={editOem}
                          onChange={(e) => setEditOem(e.target.value)}
                          className="px-3 py-2 rounded-lg bg-[#022457] border border-slate-700"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="text-slate-400">Compatible vehicle models ({editFitments.length} selected)</div>
                        <div className="flex gap-2">
                          <select
                            value={selectedMake}
                            onChange={(e) => {
                              const mk = e.target.value;
                              setSelectedMake(mk);
                              if (mk) {
                                void fetch(`/api/catalogue/models?makeId=${encodeURIComponent(mk)}`)
                                  .then((r) => (r.ok ? r.json() : { items: [] }))
                                  .then((d: { items?: ModelItem[] }) => setModels(d.items ?? []));
                              } else {
                                setModels([]);
                              }
                            }}
                            className="flex-1 px-2 py-1.5 rounded bg-[#022457] border border-slate-700"
                          >
                            <option value="">Choose make to add model</option>
                            {makes.map((mk) => <option key={mk.id} value={mk.id}>{mk.name}</option>)}
                          </select>
                          <select
                            value=""
                            onChange={(e) => {
                              const id = e.target.value;
                              if (id && !editFitments.includes(id)) setEditFitments([...editFitments, id]);
                            }}
                            disabled={!selectedMake}
                            className="flex-1 px-2 py-1.5 rounded bg-[#022457] border border-slate-700"
                          >
                            <option value="">Add model...</option>
                            {models.map((md) => (
                              <option key={md.id} value={md.id}>
                                {md.name} ({md.year_from}-{md.year_to ?? "now"})
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={selectedListing.status !== "draft"}
                        className="px-4 py-2 rounded-lg bg-[#8270F5] text-white font-semibold cursor-pointer disabled:opacity-50"
                      >
                        Save Draft
                      </button>
                    </form>

                    <div className="border-t border-slate-700 pt-3 space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <strong>Photos</strong>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handlePhotoUpload(f);
                          }}
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {selectedListing.photos.map((ph) => (
                          <div key={ph.id} className="relative w-16 h-16 rounded overflow-hidden border border-slate-700">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={toProxyMediaUrl(ph.url)} alt="" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => {
                                void fetch(`/api/seller/listings/${selectedListing.id}/photos/${ph.id}`, {
                                  method: "DELETE",
                                }).then(() => reloadSellerData());
                              }}
                              className="absolute top-0 right-0 bg-black/70 text-white px-1 text-[10px] cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-slate-700 pt-3 space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <strong>AI Suggestions</strong>
                        <button
                          type="button"
                          onClick={() => void handleRequestAi()}
                          className="px-2.5 py-1 rounded border border-slate-600 hover:border-[#8270F5] cursor-pointer"
                        >
                          Analyze Photos
                        </button>
                      </div>
                      {suggestions.map((s) => (
                        <div key={s.id} className="p-2 rounded bg-[#022457] flex justify-between items-center">
                          <span>
                            <strong>{s.field}:</strong> {s.value} ({Math.round(s.confidence * 100)}%) [{s.decision}]
                          </span>
                          {s.decision === "pending" && (
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => void handleAiDecision(s.id, "accept")}
                                className="px-2 py-0.5 rounded bg-emerald-600 text-white cursor-pointer"
                              >
                                Accept
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleAiDecision(s.id, "reject")}
                                className="px-2 py-0.5 rounded border border-slate-600 cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {tab === "orders" && (
              <div className="space-y-3">
                {orders.length === 0 ? (
                  <p className="text-slate-400 text-sm">No incoming orders yet.</p>
                ) : (
                  orders.map((o) => {
                    const label = shipLabels[o.id];
                    return (
                      <div key={o.id} className="p-4 rounded-xl border border-slate-800 bg-[#011B43] space-y-2 text-sm">
                        <div className="flex justify-between items-center">
                          <span>Order <code>{o.id}</code> — <strong>{o.status}</strong></span>
                          <strong>{(o.total_cents / 100).toFixed(2)} {o.currency}</strong>
                        </div>
                        <div className="text-xs text-slate-400">
                          Ship to: {o.shipping_address.name}, {o.shipping_address.city} ({o.shipping_address.country})
                        </div>
                        {(o.tracking_number || label) && (
                          <div className="text-xs text-blue-300">
                            Tracking: <code>{label?.tracking_number ?? o.tracking_number}</code>
                            {label?.label_url && (
                              <a href={label.label_url} target="_blank" rel="noreferrer" className="ml-3 underline">
                                Print label
                              </a>
                            )}
                          </div>
                        )}
                        {o.status === "paid" && (
                          <button
                            type="button"
                            onClick={() => void handleShipOrder(o.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#8270F5] text-white text-xs font-semibold cursor-pointer"
                          >
                            Ship Order
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {tab === "payouts" && (
              <div className="space-y-3">
                {payouts.length === 0 ? (
                  <p className="text-slate-400 text-sm">No payouts yet.</p>
                ) : (
                  payouts.map((p) => (
                    <div key={p.id} className="p-4 rounded-xl border border-slate-800 bg-[#011B43] flex justify-between items-center text-sm">
                      <div>
                        <div>Order <code>{p.order_id}</code></div>
                        <div className="text-xs text-slate-400">
                          Gross {(p.gross_cents / 100).toFixed(2)} • Fee {(p.commission_cents / 100).toFixed(2)} • Eligible {new Date(p.eligible_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">{(p.net_cents / 100).toFixed(2)} {p.currency}</div>
                        <div className="text-xs text-slate-300">{p.status}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "requests" && (
              <div className="space-y-3">
                {requests.length === 0 ? (
                  <p className="text-slate-400 text-sm">No open buyer part requests right now.</p>
                ) : (
                  requests.map((r) => {
                    const draft = offerDrafts[r.id] ?? { priceEur: "", message: "" };
                    return (
                      <div key={r.id} className="p-4 rounded-xl border border-slate-800 bg-[#011B43] space-y-3 text-sm">
                        <div className="flex justify-between items-start gap-3">
                          <div>
                            <div className="font-semibold">{r.title || `Request ${r.id}`}</div>
                            {r.description && (
                              <p className="text-xs text-slate-300 mt-0.5">{r.description}</p>
                            )}
                          </div>
                          <span className="text-xs px-2.5 py-0.5 rounded-full border border-slate-700 text-slate-300 uppercase">
                            {r.status}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="number"
                            min={0}
                            step="0.01"
                            placeholder="Offer price (EUR)"
                            value={draft.priceEur}
                            onChange={(e) =>
                              setOfferDrafts((prev) => ({
                                ...prev,
                                [r.id]: { ...draft, priceEur: e.target.value },
                              }))
                            }
                            className="w-36 px-3 py-1.5 rounded-lg bg-[#022457] border border-slate-700 text-xs"
                          />
                          <input
                            type="text"
                            placeholder="Note to buyer (optional)"
                            value={draft.message}
                            onChange={(e) =>
                              setOfferDrafts((prev) => ({
                                ...prev,
                                [r.id]: { ...draft, message: e.target.value },
                              }))
                            }
                            className="flex-1 min-w-[180px] px-3 py-1.5 rounded-lg bg-[#022457] border border-slate-700 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const cents = Math.round(Number(draft.priceEur || "0") * 100);
                              if (!cents || cents <= 0) {
                                setError("Enter a valid offer price.");
                                return;
                              }
                              setError(null);
                              setNotice(null);
                              fetch(`/api/seller/requests/${encodeURIComponent(r.id)}/offers`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  price_cents: cents,
                                  currency: "EUR",
                                  message: draft.message.trim() || undefined,
                                }),
                              })
                                .then(async (res) => {
                                  if (!res.ok) {
                                    const d = await res.json().catch(() => ({}));
                                    setError(d.error || "Failed to send offer.");
                                    return;
                                  }
                                  setNotice("Offer sent to buyer.");
                                  setOfferDrafts((prev) => ({
                                    ...prev,
                                    [r.id]: { priceEur: "", message: "" },
                                  }));
                                  await reloadSellerData();
                                })
                                .catch(() => setError("Network error while sending offer."));
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-[#8270F5] hover:bg-[#6D5AE6] text-white text-xs font-semibold cursor-pointer"
                          >
                            Send Offer
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {tab === "disputes" && (
              <div className="space-y-3">
                {disputes.length === 0 ? (
                  <p className="text-slate-400 text-sm">No seller disputes open.</p>
                ) : (
                  disputes.map((d) => {
                    const reply = disputeReplies[d.id] ?? "";
                    return (
                      <div key={d.id} className="p-4 rounded-xl border border-slate-800 bg-[#011B43] space-y-3 text-sm">
                        <div className="flex justify-between items-start gap-3">
                          <div>
                            <div className="font-semibold">
                              Dispute <code>{d.id}</code>
                              {d.order_id && (
                                <span className="text-xs text-slate-400 ml-2">
                                  Order {d.order_id}
                                </span>
                              )}
                            </div>
                            {d.reason && (
                              <p className="text-xs text-slate-300 mt-0.5">{d.reason}</p>
                            )}
                          </div>
                          <span className="text-xs px-2.5 py-0.5 rounded-full border border-amber-500/40 text-amber-300 uppercase">
                            {d.status}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Write a reply to the buyer/support..."
                            value={reply}
                            onChange={(e) =>
                              setDisputeReplies((prev) => ({
                                ...prev,
                                [d.id]: e.target.value,
                              }))
                            }
                            className="flex-1 px-3 py-1.5 rounded-lg bg-[#022457] border border-slate-700 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!reply.trim()) return;
                              setError(null);
                              setNotice(null);
                              fetch(`/api/seller/disputes/${encodeURIComponent(d.id)}/messages`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ message: reply.trim() }),
                              })
                                .then(async (res) => {
                                  if (!res.ok) {
                                    const body = await res.json().catch(() => ({}));
                                    setError(body.error || "Failed to send message.");
                                    return;
                                  }
                                  setNotice("Dispute reply sent.");
                                  setDisputeReplies((prev) => ({ ...prev, [d.id]: "" }));
                                })
                                .catch(() => setError("Network error while sending reply."));
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-[#8270F5] hover:bg-[#6D5AE6] text-white text-xs font-semibold cursor-pointer"
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
