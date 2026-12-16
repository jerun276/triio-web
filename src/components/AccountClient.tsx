"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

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
            Storefront
          </Link>
          <h1 className="text-base font-bold tracking-wide uppercase">
            Buyer Account
          </h1>
          <Link
            href="/orders"
            className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 hover:border-[#8270F5]"
          >
            My Orders
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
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

        {loading ? (
          <p className="text-slate-400 text-sm">Loading...</p>
        ) : (
          <>
            {tab === "notifications" && (
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h2 className="text-sm font-bold uppercase tracking-wide">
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
                      className="text-xs px-3 py-1.5 rounded-lg border border-slate-700 hover:border-[#8270F5] cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <p className="text-slate-400 text-sm">No notifications.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-4 rounded-xl border ${
                        n.read_at
                          ? "border-slate-800 bg-[#011B43]/60"
                          : "border-[#8270F5]/50 bg-[#011B43]"
                      } flex justify-between gap-4 items-start`}
                    >
                      <div className="space-y-1">
                        <div className="text-sm font-semibold text-white">
                          {n.title}
                        </div>
                        <div className="text-xs text-slate-300">{n.body}</div>
                        <div className="text-[11px] text-slate-500">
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
                          className="text-xs px-2.5 py-1 rounded border border-slate-700 hover:border-[#8270F5] cursor-pointer"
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
                  <p className="text-slate-400 text-sm">
                    No disputes. You can open a dispute on a delivered order from{" "}
                    <Link href="/orders" className="text-blue-400 underline">
                      My Orders
                    </Link>
                    .
                  </p>
                ) : (
                  disputes.map((d) => (
                    <div
                      key={d.id}
                      className="p-4 rounded-xl border border-slate-800 bg-[#011B43] space-y-3"
                    >
                      <div className="flex justify-between items-center text-sm">
                        <span>
                          Order <code>{d.order_id}</code> — <strong>{d.reason}</strong>
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full border border-slate-600">
                          {d.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{d.description}</p>
                      <div className="space-y-1 text-xs border-t border-slate-700/60 pt-2">
                        {d.messages.map((m) => (
                          <div key={m.id}>
                            <strong className="text-slate-200">{m.author}:</strong>{" "}
                            <span className="text-slate-300">{m.text}</span>
                          </div>
                        ))}
                      </div>
                      {d.status === "open" && (
                        <div className="flex flex-wrap gap-2">
                          <input
                            className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-[#022457] border border-slate-700 text-xs"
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
                            className="px-3 py-1.5 rounded-lg bg-[#8270F5] text-white text-xs font-semibold cursor-pointer"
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
                            className="px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-300 text-xs cursor-pointer"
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
                  className="p-4 rounded-xl border border-slate-800 bg-[#011B43] space-y-3"
                >
                  <h2 className="text-sm font-bold">Request a part</h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      required
                      minLength={3}
                      placeholder="Part title (e.g. Bosch Alternator 120A)"
                      value={reqTitle}
                      onChange={(e) => setReqTitle(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#022457] border border-slate-700 text-sm"
                    />
                    <input
                      placeholder="OEM number (optional)"
                      value={reqOem}
                      onChange={(e) => setReqOem(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#022457] border border-slate-700 text-sm"
                    />
                  </div>
                  <textarea
                    required
                    rows={2}
                    placeholder="Vehicle details & part notes..."
                    value={reqDesc}
                    onChange={(e) => setReqDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#022457] border border-slate-700 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#8270F5] text-white text-xs font-semibold cursor-pointer"
                  >
                    Post Request
                  </button>
                </form>

                <div className="space-y-3">
                  {requests.map((r) => (
                    <div
                      key={r.id}
                      className="p-4 rounded-xl border border-slate-800 bg-[#011B43] space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <strong className="text-sm">{r.title}</strong>
                        <span className="text-xs px-2 py-0.5 rounded-full border border-slate-600">
                          {r.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{r.description}</p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => void loadRequestDetail(r.id)}
                          className="text-xs px-3 py-1 rounded border border-slate-700 hover:border-[#8270F5] cursor-pointer"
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
                            className="text-xs px-3 py-1 rounded border border-rose-500/40 text-rose-300 cursor-pointer"
                          >
                            Close
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {selectedReq && (
                  <div className="p-4 rounded-xl border border-[#8270F5]/50 bg-[#011B43] space-y-3">
                    <div className="flex justify-between items-center">
                      <strong className="text-sm">
                        Offers for {selectedReq.title}
                      </strong>
                      <button
                        type="button"
                        onClick={() => setSelectedReq(null)}
                        className="text-xs text-slate-400 cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    {!selectedReq.offers || selectedReq.offers.length === 0 ? (
                      <p className="text-xs text-slate-400">No offers yet.</p>
                    ) : (
                      selectedReq.offers.map((o) => (
                        <div
                          key={o.id}
                          className="p-3 rounded-lg bg-[#022457] border border-slate-700 flex justify-between items-center text-xs"
                        >
                          <div>
                            <div>
                              <strong>
                                {(o.price_cents / 100).toFixed(2)} {o.currency}
                              </strong>{" "}
                              ({o.condition}) — {o.status}
                            </div>
                            <div className="text-slate-400">{o.note}</div>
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
                              className="px-3 py-1.5 rounded bg-emerald-600 text-white font-semibold cursor-pointer"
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
                  className="p-4 rounded-xl border border-slate-800 bg-[#011B43] space-y-3"
                >
                  <h2 className="text-sm font-bold">Open support ticket</h2>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <select
                      value={ticketTopic}
                      onChange={(e) => setTicketTopic(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#022457] border border-slate-700 text-sm"
                    >
                      <option value="order">Order</option>
                      <option value="payment">Payment</option>
                      <option value="account">Account</option>
                      <option value="listing">Listing</option>
                      <option value="other">Other</option>
                    </select>
                    <input
                      required
                      minLength={3}
                      placeholder="Subject"
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      className="px-3 py-2 rounded-lg bg-[#022457] border border-slate-700 text-sm"
                    />
                  </div>
                  <textarea
                    required
                    rows={2}
                    placeholder="Describe your issue..."
                    value={ticketText}
                    onChange={(e) => setTicketText(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#022457] border border-slate-700 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#8270F5] text-white text-xs font-semibold cursor-pointer"
                  >
                    Submit Ticket
                  </button>
                </form>

                <div className="space-y-3">
                  {tickets.map((tk) => (
                    <div
                      key={tk.id}
                      className="p-4 rounded-xl border border-slate-800 bg-[#011B43] space-y-2"
                    >
                      <div className="flex justify-between items-center text-sm">
                        <span>
                          <strong>{tk.subject}</strong> ({tk.topic})
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full border border-slate-600">
                          {tk.status}
                        </span>
                      </div>
                      <div className="space-y-1 text-xs border-t border-slate-700/60 pt-2">
                        {tk.messages.map((m) => (
                          <div key={m.id}>
                            <strong>{m.author}:</strong> {m.text}
                          </div>
                        ))}
                      </div>
                      {tk.status !== "closed" && (
                        <div className="flex flex-wrap gap-2">
                          <input
                            className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-[#022457] border border-slate-700 text-xs"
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
                            className="px-3 py-1.5 rounded-lg bg-[#8270F5] text-white text-xs font-semibold cursor-pointer"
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
                            className="px-3 py-1.5 rounded-lg border border-slate-700 text-xs cursor-pointer"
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
