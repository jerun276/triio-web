"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { SubpageHeader } from "./SubpageHeader";

type Tab = "disputes" | "requests" | "support" | "notifications";

interface Dispute {
  id: string;
  order_id: string;
  reason: string;
  description: string;
  status: string;
  messages: Array<{ id: string; author: string; text: string; created_at: string }>;
  created_at: string;
}

interface PartRequest {
  id: string;
  title: string;
  description: string;
  oem_number: string | null;
  status: string;
  expires_at: string;
  offers?: Array<{
    id: string;
    price_cents: number;
    currency: string;
    condition: string;
    note: string;
    status: string;
  }>;
}

interface Ticket {
  id: string;
  topic: string;
  subject: string;
  status: string;
  messages: Array<{ id: string; author: string; text: string; created_at: string }>;
  updated_at: string;
}

interface Notification {
  id: string;
  kind: string;
  title: string;
  body: string;
  read_at: string | null;
  created_at: string;
}

export function AccountClient() {
  const [tab, setTab] = useState<Tab>("notifications");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [disputeReply, setDisputeReply] = useState<Record<string, string>>({});

  const [requests, setRequests] = useState<PartRequest[]>([]);
  const [selectedReq, setSelectedReq] = useState<PartRequest | null>(null);
  const [reqTitle, setReqTitle] = useState("");
  const [reqDesc, setReqDesc] = useState("");
  const [reqOem, setReqOem] = useState("");

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [ticketTopic, setTicketTopic] = useState("order");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketText, setTicketText] = useState("");
  const [ticketReply, setTicketReply] = useState<Record<string, string>>({});

  const [notifications, setNotifications] = useState<Notification[]>([]);

  async function reloadAll() {
    setError(null);
    try {
      const [dRes, rRes, tRes, nRes] = await Promise.all([
        fetch("/api/disputes"),
        fetch("/api/requests"),
        fetch("/api/support/tickets"),
        fetch("/api/notifications"),
      ]);
      if (dRes.status === 401) {
        setError("Please sign in on the storefront to access your account.");
        return;
      }
      if (dRes.ok) setDisputes(((await dRes.json()).items ?? []) as Dispute[]);
      if (rRes.ok) setRequests(((await rRes.json()).items ?? []) as PartRequest[]);
      if (tRes.ok) setTickets(((await tRes.json()).items ?? []) as Ticket[]);
      if (nRes.ok) setNotifications(((await nRes.json()).items ?? []) as Notification[]);
    } catch {
      setError("Unable to reach account services.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/disputes"),
      fetch("/api/requests"),
      fetch("/api/support/tickets"),
      fetch("/api/notifications"),
    ])
      .then(async ([dRes, rRes, tRes, nRes]) => {
        if (!active) return;
        if (dRes.status === 401) {
          setError("Please sign in on the storefront to access your account.");
          return;
        }
        if (dRes.ok) setDisputes(((await dRes.json()).items ?? []) as Dispute[]);
        if (rRes.ok) setRequests(((await rRes.json()).items ?? []) as PartRequest[]);
        if (tRes.ok) setTickets(((await tRes.json()).items ?? []) as Ticket[]);
        if (nRes.ok) setNotifications(((await nRes.json()).items ?? []) as Notification[]);
      })
      .catch(() => {
        if (active) setError("Unable to reach account services.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateRequest(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: reqTitle.trim(),
        description: reqDesc.trim(),
        ...(reqOem.trim() ? { oem_number: reqOem.trim() } : {}),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Unable to create part request");
      return;
    }
    setReqTitle("");
    setReqDesc("");
    setReqOem("");
    await reloadAll();
  }

  async function loadRequestDetail(id: string) {
    const res = await fetch(`/api/requests/${id}`);
    if (res.ok) {
      setSelectedReq((await res.json()) as PartRequest);
    }
  }

  async function handleCreateTicket(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/support/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: ticketTopic,
        subject: ticketSubject.trim(),
        text: ticketText.trim(),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error || "Unable to open ticket");
      return;
    }
    setTicketSubject("");
    setTicketText("");
    await reloadAll();
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#022457]">
      <SubpageHeader active="account" />

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center px-2.5 py-1 rounded bg-[#F0EDFF] border border-[#8270F5]/30 text-[#6954D9] font-label-caps text-[11px] uppercase tracking-widest font-semibold mb-1.5">
              BUYER WORKSPACE
            </div>
            <h1 className="font-headline-lg text-3xl font-bold text-[#022457] tracking-tight">
              Account &amp; Inbox
            </h1>
          </div>
          <Link
            href="/orders"
            className="h-9 px-3.5 rounded-lg bg-white border border-slate-200 hover:border-[#11B7A3] font-label-caps text-xs uppercase text-slate-700 flex items-center"
          >
            My Orders
          </Link>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {(
            [
              ["notifications", `Notifications (${notifications.filter((n) => !n.read_at).length})`],
              ["disputes", `Disputes (${disputes.length})`],
              ["requests", `Part Requests (${requests.length})`],
              ["support", `Support (${tickets.length})`],
            ] as Array<[Tab, string]>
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

        {loading ? (
          <p className="text-slate-500 text-sm font-label-caps">Loading...</p>
        ) : (
          <>
            {tab === "notifications" && (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h2 className="font-headline-sm text-base font-bold text-[#022457]">
                    Inbox
                  </h2>
                  {notifications.some((n) => !n.read_at) && (
                    <button
                      type="button"
                      onClick={() => {
                        void fetch("/api/notifications/read-all", {
                          method: "POST",
                        }).then(() => reloadAll());
                      }}
                      className="font-label-caps text-xs uppercase px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#11B7A3] text-slate-700 cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="text-slate-500 text-sm">No notifications.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-4 rounded-xl border bg-white shadow-sm ${
                        n.read_at ? "border-slate-200 opacity-80" : "border-[#11B7A3]"
                      } flex justify-between gap-4 items-start`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          {!n.read_at && (
                            <span className="w-2 h-2 rounded-full bg-[#11B7A3] shrink-0" />
                          )}
                          <div className="font-headline-sm text-sm font-bold text-[#022457]">
                            {n.title}
                          </div>
                        </div>
                        <div className="text-xs text-slate-600">{n.body}</div>
                        <div className="font-label-caps text-[11px] text-slate-400">
                          {new Date(n.created_at).toLocaleString()}
                        </div>
                      </div>
                      {!n.read_at && (
                        <button
                          type="button"
                          onClick={() => {
                            void fetch(`/api/notifications/${n.id}/read`, {
                              method: "POST",
                            }).then(() => reloadAll());
                          }}
                          className="shrink-0 font-label-caps text-[11px] uppercase px-3 py-1.5 rounded-full border border-slate-200 bg-[#F8FAFC] hover:border-[#11B7A3] text-[#022457] cursor-pointer"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "disputes" && (
              <div className="space-y-4">
                {disputes.length === 0 ? (
                  <p className="text-slate-500 text-sm">
                    No disputes. You can open a dispute on a delivered order from{" "}
                    <Link href="/orders" className="text-[#8270F5] underline font-semibold">
                      My Orders
                    </Link>
                    .
                  </p>
                ) : (
                  disputes.map((d) => (
                    <div
                      key={d.id}
                      className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3"
                    >
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-[#022457]">
                          Order <code className="font-label-caps font-bold">{d.order_id}</code> —{" "}
                          <strong>{d.reason}</strong>
                        </span>
                        <span className="font-label-caps text-[11px] uppercase px-2.5 py-0.5 rounded-full border border-amber-200 bg-amber-50 text-amber-700 font-semibold">
                          {d.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{d.description}</p>
                      <div className="space-y-1.5 text-xs border-t border-slate-200 pt-3">
                        {d.messages.map((m) => (
                          <div key={m.id}>
                            <strong className="text-[#022457] capitalize">{m.author}:</strong>{" "}
                            <span className="text-slate-600">{m.text}</span>
                          </div>
                        ))}
                      </div>
                      {d.status === "open" && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <input
                            id={`dispute-reply-${d.id}`}
                            name={`dispute_reply_${d.id}`}
                            className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs text-[#022457]"
                            placeholder="Reply..."
                            value={disputeReply[d.id] ?? ""}
                            onChange={(e) =>
                              setDisputeReply((prev) => ({
                                ...prev,
                                [d.id]: e.target.value,
                              }))
                            }
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const text = (disputeReply[d.id] ?? "").trim();
                              if (!text) return;
                              void fetch(`/api/disputes/${d.id}/messages`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ text }),
                              }).then(() => {
                                setDisputeReply((prev) => ({ ...prev, [d.id]: "" }));
                                return reloadAll();
                              });
                            }}
                            className="px-4 py-2 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase font-semibold cursor-pointer"
                          >
                            Send
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void fetch(`/api/disputes/${d.id}/withdraw`, {
                                method: "POST",
                              }).then(() => reloadAll());
                            }}
                            className="px-4 py-2 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 font-label-caps text-xs uppercase cursor-pointer"
                          >
                            Withdraw
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === "requests" && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateRequest}
                  className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3"
                >
                  <h2 className="font-headline-sm text-base font-bold text-[#022457]">
                    Request a Part
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      id="request-title"
                      name="title"
                      required
                      minLength={3}
                      placeholder="Part title (e.g. Bosch Alternator 120A)"
                      value={reqTitle}
                      onChange={(e) => setReqTitle(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-sm text-[#022457]"
                    />
                    <input
                      id="request-oem"
                      name="oem"
                      placeholder="OEM number (optional)"
                      value={reqOem}
                      onChange={(e) => setReqOem(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-sm text-[#022457]"
                    />
                  </div>
                  <textarea
                    id="request-description"
                    name="description"
                    required
                    rows={2}
                    placeholder="Vehicle details & part notes..."
                    value={reqDesc}
                    onChange={(e) => setReqDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-sm text-[#022457]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase font-semibold cursor-pointer"
                  >
                    Post Request
                  </button>
                </form>

                <div className="space-y-3">
                  {requests.map((r) => (
                    <div
                      key={r.id}
                      className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <strong className="font-headline-sm text-sm text-[#022457]">
                          {r.title}
                        </strong>
                        <span className="font-label-caps text-[11px] uppercase px-2.5 py-0.5 rounded-full border border-[#8270F5]/30 bg-[#F0EDFF] text-[#6954D9] font-semibold">
                          {r.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{r.description}</p>
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => void loadRequestDetail(r.id)}
                          className="font-label-caps text-xs uppercase px-3.5 py-1.5 rounded-full border border-slate-200 bg-[#F8FAFC] hover:border-[#8270F5] text-[#022457] font-semibold cursor-pointer"
                        >
                          View offers
                        </button>
                        {r.status === "open" && (
                          <button
                            type="button"
                            onClick={() => {
                              void fetch(`/api/requests/${r.id}/close`, {
                                method: "POST",
                              }).then(() => reloadAll());
                            }}
                            className="font-label-caps text-xs uppercase px-3.5 py-1.5 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            Close
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {selectedReq && (
                  <div className="p-5 rounded-xl border border-[#8270F5] bg-white shadow-sm space-y-3">
                    <div className="flex justify-between items-center">
                      <strong className="font-headline-sm text-sm text-[#022457]">
                        Offers for {selectedReq.title}
                      </strong>
                      <button
                        type="button"
                        onClick={() => setSelectedReq(null)}
                        className="font-label-caps text-xs text-slate-500 hover:text-[#022457] cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    {!selectedReq.offers || selectedReq.offers.length === 0 ? (
                      <p className="text-xs text-slate-500">No offers yet.</p>
                    ) : (
                      selectedReq.offers.map((o) => (
                        <div
                          key={o.id}
                          className="p-3.5 rounded-lg bg-[#F8FAFC] border border-slate-200 flex justify-between items-center text-xs gap-3"
                        >
                          <div>
                            <div className="text-[#022457]">
                              <strong className="font-headline-sm text-sm">
                                {(o.price_cents / 100).toFixed(2)} {o.currency}
                              </strong>{" "}
                              <span className="capitalize">({o.condition})</span> — {o.status}
                            </div>
                            <div className="text-slate-500 mt-0.5">{o.note}</div>
                          </div>
                          {selectedReq.status === "open" && o.status === "pending" && (
                            <button
                              type="button"
                              onClick={() => {
                                void fetch(`/api/requests/${selectedReq.id}/accept`, {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ offer_id: o.id }),
                                }).then(() => {
                                  setSelectedReq(null);
                                  return reloadAll();
                                });
                              }}
                              className="px-4 py-1.5 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps uppercase font-semibold cursor-pointer"
                            >
                              Accept
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {tab === "support" && (
              <div className="space-y-6">
                <form
                  onSubmit={handleCreateTicket}
                  className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-3"
                >
                  <h2 className="font-headline-sm text-base font-bold text-[#022457]">
                    Open Support Ticket
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <select
                      id="ticket-topic"
                      name="topic"
                      value={ticketTopic}
                      onChange={(e) => setTicketTopic(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-sm text-[#022457]"
                    >
                      <option value="order">Order</option>
                      <option value="payment">Payment</option>
                      <option value="account">Account</option>
                      <option value="listing">Listing</option>
                      <option value="other">Other</option>
                    </select>
                    <input
                      id="ticket-subject"
                      name="subject"
                      required
                      minLength={3}
                      placeholder="Subject"
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-sm text-[#022457]"
                    />
                  </div>
                  <textarea
                    id="ticket-text"
                    name="text"
                    required
                    rows={2}
                    placeholder="Describe your issue..."
                    value={ticketText}
                    onChange={(e) => setTicketText(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-sm text-[#022457]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase font-semibold cursor-pointer"
                  >
                    Submit Ticket
                  </button>
                </form>

                <div className="space-y-3">
                  {tickets.map((tk) => (
                    <div
                      key={tk.id}
                      className="p-5 rounded-xl border border-slate-200 bg-white shadow-sm space-y-2.5"
                    >
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-[#022457]">
                          <strong className="font-headline-sm">{tk.subject}</strong>{" "}
                          <span className="text-slate-500 text-xs">({tk.topic})</span>
                        </span>
                        <span className="font-label-caps text-[11px] uppercase px-2.5 py-0.5 rounded-full border border-slate-200 bg-slate-100 text-slate-700 font-semibold">
                          {tk.status}
                        </span>
                      </div>
                      <div className="space-y-1.5 text-xs border-t border-slate-200 pt-2.5">
                        {tk.messages.map((m) => (
                          <div key={m.id}>
                            <strong className="text-[#022457] capitalize">{m.author}:</strong>{" "}
                            <span className="text-slate-600">{m.text}</span>
                          </div>
                        ))}
                      </div>
                      {tk.status !== "closed" && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <input
                            id={`ticket-reply-${tk.id}`}
                            name={`ticket_reply_${tk.id}`}
                            className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-[#F8FAFC] border border-slate-200 text-xs text-[#022457]"
                            placeholder="Reply..."
                            value={ticketReply[tk.id] ?? ""}
                            onChange={(e) =>
                              setTicketReply((prev) => ({
                                ...prev,
                                [tk.id]: e.target.value,
                              }))
                            }
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const text = (ticketReply[tk.id] ?? "").trim();
                              if (!text) return;
                              void fetch(`/api/support/tickets/${tk.id}/messages`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ text }),
                              }).then(() => {
                                setTicketReply((prev) => ({ ...prev, [tk.id]: "" }));
                                return reloadAll();
                              });
                            }}
                            className="px-4 py-2 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase font-semibold cursor-pointer"
                          >
                            Send
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              void fetch(`/api/support/tickets/${tk.id}/close`, {
                                method: "POST",
                              }).then(() => reloadAll());
                            }}
                            className="px-4 py-2 rounded-full border border-slate-200 bg-[#F8FAFC] text-slate-600 hover:text-[#022457] font-label-caps text-xs uppercase cursor-pointer"
                          >
                            Close
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
