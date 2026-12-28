"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toProxyMediaUrl } from "@/lib/backend";
import { SubpageHeader } from "./SubpageHeader";

type SellerTab = "listings" | "orders" | "payouts";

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
      const [lRes, oRes, pRes] = await Promise.all([
        fetch("/api/seller/listings"),
        fetch("/api/seller/orders"),
        fetch("/api/seller/payouts"),
      ]);
      if (lRes.status === 401 || lRes.status === 403) {
        setError("Sign in with a verified seller account to use the Seller Portal.");
        return;
      }
      if (lRes.ok) setListings(((await lRes.json()).items ?? []) as SellerListing[]);
      if (oRes.ok) setOrders(((await oRes.json()).items ?? []) as SellerOrder[]);
      if (pRes.ok) setPayouts(((await pRes.json()).items ?? []) as SellerPayout[]);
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
    <div className="min-h-screen bg-[#F8FAFC] text-[#022457]">
      <SubpageHeader active="seller" />

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center px-2.5 py-1 rounded bg-[#F0EDFF] border border-[#8270F5]/30 text-[#6954D9] font-label-caps text-[11px] uppercase tracking-widest font-semibold mb-1.5">
              SELLER WORKSPACE
            </div>
            <h1 className="font-headline-lg text-3xl font-bold text-[#022457] tracking-tight">
              Seller Portal
            </h1>
          </div>
          <button
            type="button"
            onClick={() => void reloadSellerData()}
            className="h-9 px-3.5 rounded-lg bg-white border border-slate-200 hover:border-[#11B7A3] font-label-caps text-xs uppercase text-slate-700 cursor-pointer"
          >
            Refresh
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {(
            [
              ["listings", `Listings (${listings.length})`],
              ["orders", `Incoming Orders (${orders.length})`],
              ["payouts", `Payouts (${payouts.length})`],
            ] as Array<[SellerTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-4 py-2 rounded-full font-label-caps text-xs uppercase tracking-wider font-semibold cursor-pointer transition-colors ${
                tab === id
                  ? "bg-[#8270F5] text-white shadow-sm"
                  : "bg-white text-slate-600 hover:text-[#022457] border border-slate-200 hover:border-[#8270F5]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-sm">
            {error}
          </div>
        )}
        {notice && (
          <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-700 text-sm">
            {notice}
          </div>
        )}

        {loading ? (
          <p className="text-slate-500 text-sm font-label-caps">Loading seller workspace...</p>
        ) : (
          <>
            {tab === "listings" && (
              <div className="grid lg:grid-cols-2 gap-6 items-start">
                <div className="space-y-4">
                  <form onSubmit={handleCreateDraft} className="flex gap-2">
                    <input
                      id="new-listing-title"
                      name="title"
                      required
                      placeholder="New part title..."
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-lg bg-white border border-slate-200 text-sm text-[#022457]"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase font-semibold cursor-pointer whitespace-nowrap"
                    >
                      New Draft
                    </button>
                  </form>

                  <div className="space-y-2.5">
                    {listings.map((l) => (
                      <div
                        key={l.id}
                        className={`p-4 rounded-xl border bg-white shadow-sm transition-colors ${
                          selectedId === l.id
                            ? "border-[#8270F5] ring-1 ring-[#8270F5]/30"
                            : "border-slate-200 hover:border-slate-300"
                        } flex justify-between items-center gap-3`}
                      >
                        <div className="min-w-0">
                          <div className="font-headline-sm text-sm font-bold text-[#022457] truncate">
                            {l.title}
                          </div>
                          <div className="font-label-caps text-[11px] text-slate-500 mt-0.5">
                            <span
                              className={
                                l.status === "published"
                                  ? "text-[#11B7A3] font-semibold uppercase"
                                  : "uppercase"
                              }
                            >
                              {l.status}
                            </span>{" "}
                            •{" "}
                            {l.price_cents
                              ? `${(l.price_cents / 100).toFixed(2)} ${l.currency}`
                              : "No price"}{" "}
                            • {l.photos.length} photo{l.photos.length === 1 ? "" : "s"}
                          </div>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => selectListing(l)}
                            className="font-label-caps text-[11px] uppercase px-3 py-1.5 rounded-full border border-slate-200 bg-[#F8FAFC] hover:border-[#8270F5] text-[#022457] font-semibold cursor-pointer"
                          >
                            Edit
                          </button>
                          {l.status === "draft" && (
                            <button
                              type="button"
                              onClick={() => void handleListingAction(l.id, "publish")}
                              className="font-label-caps text-[11px] uppercase px-3 py-1.5 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-semibold cursor-pointer"
                            >
                              Publish
                            </button>
                          )}
                          {l.status === "published" && (
                            <button
                              type="button"
                              onClick={() => void handleListingAction(l.id, "unpublish")}
                              className="font-label-caps text-[11px] uppercase px-3 py-1.5 rounded-full border border-amber-200 bg-amber-50 text-amber-700 font-semibold cursor-pointer"
                            >
                              Unpublish
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedListing ? (
                  <div className="p-5 sm:p-6 rounded-xl border border-slate-200 bg-white shadow-sm space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-200 pb-3">
                      <h2 className="font-headline-sm text-base font-bold text-[#022457]">
                        Edit Listing{" "}
                        <span className="font-label-caps text-xs uppercase text-[#8270F5]">
                          ({selectedListing.status})
                        </span>
                      </h2>
                      <button
                        type="button"
                        onClick={() => void handleListingAction(selectedListing.id, "archive")}
                        className="font-label-caps text-xs text-rose-600 hover:underline cursor-pointer"
                      >
                        Archive
                      </button>
                    </div>

                    <form onSubmit={handleSaveDraft} className="space-y-3 text-xs">
                      <input
                        id="edit-listing-title"
                        name="edit_title"
                        required
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Title (min 5 chars)"
                        className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[#022457]"
                      />
                      <textarea
                        id="edit-listing-desc"
                        name="edit_desc"
                        rows={3}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Description (min 20 chars to publish)"
                        className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[#022457]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          id="edit-listing-category"
                          name="edit_category"
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                          className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[#022457]"
                        >
                          <option value="">Select category</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>{c.name_en}</option>
                          ))}
                        </select>
                        <select
                          id="edit-listing-condition"
                          name="edit_condition"
                          value={editCondition}
                          onChange={(e) => setEditCondition(e.target.value as "new" | "used" | "refurbished")}
                          className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[#022457]"
                        >
                          <option value="new">New</option>
                          <option value="used">Used</option>
                          <option value="refurbished">Refurbished</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          id="edit-listing-price"
                          name="edit_price"
                          type="number"
                          step="0.01"
                          min="0.01"
                          placeholder="Price (EUR)"
                          value={editPriceEur}
                          onChange={(e) => setEditPriceEur(e.target.value)}
                          className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[#022457]"
                        />
                        <input
                          id="edit-listing-oem"
                          name="edit_oem"
                          placeholder="OEM number"
                          value={editOem}
                          onChange={(e) => setEditOem(e.target.value)}
                          className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[#022457]"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="font-label-caps text-[11px] text-slate-500">
                          Compatible vehicle models ({editFitments.length} selected)
                        </div>
                        <div className="flex gap-2">
                          <select
                            id="edit-listing-make"
                            name="edit_make"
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
                            className="flex-1 px-2.5 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[#022457]"
                          >
                            <option value="">Choose make to add model</option>
                            {makes.map((mk) => <option key={mk.id} value={mk.id}>{mk.name}</option>)}
                          </select>
                          <select
                            id="edit-listing-model"
                            name="edit_model"
                            value=""
                            onChange={(e) => {
                              const id = e.target.value;
                              if (id && !editFitments.includes(id)) setEditFitments([...editFitments, id]);
                            }}
                            disabled={!selectedMake}
                            className="flex-1 px-2.5 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-[#022457]"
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
                        className="px-5 py-2 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps uppercase font-semibold cursor-pointer disabled:opacity-50"
                      >
                        Save Draft
                      </button>
                    </form>

                    <div className="border-t border-slate-200 pt-3 space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <strong className="text-[#022457]">Photos</strong>
                        <input
                          id="edit-listing-photo"
                          name="edit_photo"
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
                          <div key={ph.id} className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-200 bg-[#F8FAFC]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={toProxyMediaUrl(ph.url)} alt="" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => {
                                void fetch(`/api/seller/listings/${selectedListing.id}/photos/${ph.id}`, {
                                  method: "DELETE",
                                }).then(() => reloadSellerData());
                              }}
                              className="absolute top-0 right-0 bg-[#022457] text-white px-1.5 text-[10px] cursor-pointer"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-slate-200 pt-3 space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <strong className="text-[#022457]">AI Suggestions</strong>
                        <button
                          type="button"
                          onClick={() => void handleRequestAi()}
                          className="font-label-caps text-[11px] uppercase px-3 py-1 rounded-full border border-slate-200 bg-[#F8FAFC] hover:border-[#8270F5] text-[#022457] cursor-pointer"
                        >
                          Analyze Photos
                        </button>
                      </div>
                      {suggestions.map((s) => (
                        <div key={s.id} className="p-2.5 rounded-lg bg-[#F8FAFC] border border-slate-200 flex justify-between items-center">
                          <span className="text-[#022457]">
                            <strong>{s.field}:</strong> {s.value} ({Math.round(s.confidence * 100)}%) [{s.decision}]
                          </span>
                          {s.decision === "pending" && (
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleAiDecision(s.id, "accept")}
                                className="px-2.5 py-1 rounded-full bg-[#11B7A3] text-white font-semibold cursor-pointer"
                              >
                                Accept
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleAiDecision(s.id, "reject")}
                                className="px-2.5 py-1 rounded-full border border-slate-300 text-slate-600 cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-10 rounded-xl border border-dashed border-slate-300 bg-white text-center space-y-2">
                    <span className="material-symbols-outlined text-[36px] text-[#8270F5]">
                      edit_note
                    </span>
                    <h3 className="font-headline-sm text-base font-bold text-[#022457]">
                      Select a Listing to Edit
                    </h3>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto">
                      Click <strong>Edit</strong> on any part on the left to update pricing, OEM references, vehicle fitments, photos, or AI suggestions.
                    </p>
                  </div>
                )}
              </div>
            )}

            {tab === "orders" && (
              <div className="space-y-3">
                {orders.length === 0 ? (
                  <p className="text-slate-500 text-sm">No incoming orders yet.</p>
                ) : (
                  orders.map((o) => {
                    const label = shipLabels[o.id];
                    return (
                      <div key={o.id} className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-2.5 text-sm">
                        <div className="flex justify-between items-center">
                          <span className="text-[#022457]">
                            Order <code className="font-label-caps font-bold">{o.id}</code> —{" "}
                            <span className="font-label-caps text-xs uppercase font-semibold text-[#8270F5]">
                              {o.status}
                            </span>
                          </span>
                          <strong className="font-headline-md text-base text-[#022457]">
                            {(o.total_cents / 100).toFixed(2)} {o.currency}
                          </strong>
                        </div>
                        <div className="text-xs text-slate-500">
                          Ship to: {o.shipping_address.name}, {o.shipping_address.city} ({o.shipping_address.country})
                        </div>
                        {(o.tracking_number || label) && (
                          <div className="font-label-caps text-xs text-[#8270F5]">
                            Tracking: <code>{label?.tracking_number ?? o.tracking_number}</code>
                            {label?.label_url && (
                              <a href={label.label_url} target="_blank" rel="noreferrer" className="ml-3 underline text-[#11B7A3]">
                                Print label
                              </a>
                            )}
                          </div>
                        )}
                        {o.status === "paid" && (
                          <button
                            type="button"
                            onClick={() => void handleShipOrder(o.id)}
                            className="px-4 py-2 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase font-semibold cursor-pointer"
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
                  <p className="text-slate-500 text-sm">No payouts yet.</p>
                ) : (
                  payouts.map((p) => (
                    <div key={p.id} className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm flex justify-between items-center text-sm">
                      <div>
                        <div className="font-headline-sm font-bold text-[#022457]">
                          Order <code className="font-label-caps">{p.order_id}</code>
                        </div>
                        <div className="font-label-caps text-xs text-slate-500 mt-0.5">
                          Gross {(p.gross_cents / 100).toFixed(2)} • Fee {(p.commission_cents / 100).toFixed(2)} • Eligible {new Date(p.eligible_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-headline-md text-base font-bold text-[#022457]">
                          {(p.net_cents / 100).toFixed(2)} {p.currency}
                        </div>
                        <div className={`font-label-caps text-xs uppercase font-semibold ${p.status === "paid" ? "text-[#11B7A3]" : "text-amber-600"}`}>
                          {p.status}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
