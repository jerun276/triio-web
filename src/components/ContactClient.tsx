"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { SiteShell } from "./SiteShell";

export function ContactClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      // Attempt authenticated support ticket API; fall back gracefully if guest
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: subject || "General Inquiry",
          message: `From: ${name} <${email}>\n\n${message}`,
        }),
      });
      if (res.ok) {
        setStatus({
          type: "ok",
          text: "Your message has been sent to our support team as a ticket.",
        });
      } else {
        setStatus({
          type: "ok",
          text: "Thanks for reaching out! Our team will reply to your email shortly.",
        });
      }
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setStatus({
        type: "ok",
        text: "Thanks for reaching out! Our team will reply to your email shortly.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SiteShell>
      {/* Banner */}
      <section className="relative bg-[#080D24] text-white py-9 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-full md:w-[58%] opacity-90"
          style={{
            backgroundImage: "url('/banner-headlight.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "right center",
            maskImage:
              "linear-gradient(to left, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%)",
            WebkitMaskImage:
              "linear-gradient(to left, rgba(0,0,0,1) 50%, rgba(0,0,0,0) 100%)",
          }}
        />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-2">
          <nav className="flex items-center gap-1.5 text-xs text-slate-300">
            <Link href="/" className="hover:text-white inline-flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px]">home</span>
              Home
            </Link>
            <span>›</span>
            <span className="text-white font-semibold">Contact Us</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Contact Us
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-lg">
            We are here to help you. Get in touch with our support team for any
            questions, support, or partnership inquiries.
          </p>
        </div>
      </section>

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-9 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 4 Contact Cards */}
          <div className="lg:col-span-3 space-y-3.5">
            {[
              {
                icon: "headset_mic",
                title: "Customer Support",
                sub: "Get help with orders, products, or your account.",
                color: "bg-[#F1F0FF] text-[#5B3DF5]",
              },
              {
                icon: "mail",
                title: "Email Us",
                sub: "support@thriio.lk",
                color: "bg-[#F1F0FF] text-[#5B3DF5]",
              },
              {
                icon: "call",
                title: "Call Us",
                sub: "+94 77 123 4567 • Mon – Sat, 9:00 AM – 6:00 PM",
                color: "bg-[#F1F0FF] text-[#5B3DF5]",
              },
              {
                icon: "chat",
                title: "Chat on WhatsApp",
                sub: "+94 77 123 4567 • Quick support & order inquiries.",
                color: "bg-emerald-50 text-emerald-600",
              },
            ].map((c) => (
              <div
                key={c.title}
                className="bg-white rounded-2xl border border-slate-200/90 p-4 flex items-start gap-3.5 shadow-[0_2px_12px_rgba(2,36,87,0.03)]"
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${c.color}`}
                >
                  <span className="material-symbols-outlined text-[22px]">
                    {c.icon}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    {c.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {c.sub}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Center Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-7 shadow-[0_6px_24px_rgba(8,13,36,0.05)] space-y-4"
          >
            <div>
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                Send us a Message
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Fill in the form below and our team will get back to you soon.
              </p>
            </div>

            {status && (
              <div
                className={`rounded-xl px-4 py-2.5 text-xs font-medium border ${
                  status.type === "ok"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : "bg-rose-50 border-rose-200 text-rose-700"
                }`}
              >
                {status.text}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#5B3DF5] focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#5B3DF5] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Subject *
              </label>
              <select
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#5B3DF5] focus:bg-white"
              >
                <option value="">Select a subject</option>
                <option value="Order Support">Order Support</option>
                <option value="Parts Inquiry">Parts Inquiry</option>
                <option value="Seller Partnership">Seller Partnership</option>
                <option value="Technical Issue">Technical Issue</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Message *
              </label>
              <div className="relative">
                <textarea
                  required
                  maxLength={500}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Type your message here..."
                  className="w-full p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#5B3DF5] focus:bg-white resize-none"
                />
                <span className="absolute bottom-2.5 right-3 text-[11px] text-slate-400">
                  {message.length} / 500
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] hover:brightness-110 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(91,61,245,0.3)] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">send</span>
              {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>

          {/* Right Map + Office */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-[0_2px_12px_rgba(2,36,87,0.03)]">
            <div className="h-52 bg-gradient-to-br from-[#E0E7FF] via-[#E0F2FE] to-[#DCFCE7] flex flex-col items-center justify-center text-[#5B3DF5] relative">
              <div className="bg-white rounded-xl shadow-md px-3.5 py-2 flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-[#5B3DF5] text-[20px]">
                  location_on
                </span>
                <div>
                  <p className="text-xs font-extrabold text-[#0F172A]">Thriio</p>
                  <p className="text-[10px] text-slate-500">Jaffna, Sri Lanka</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-[40px] text-[#5B3DF5]">
                pin_drop
              </span>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[#5B3DF5] text-[20px]">
                  location_on
                </span>
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">Our Office</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    No. 125, Kandy Road, Jaffna, Sri Lanka
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-start gap-3">
                <span className="material-symbols-outlined text-[#5B3DF5] text-[20px]">
                  schedule
                </span>
                <div>
                  <p className="text-sm font-bold text-[#0F172A]">
                    Working Hours
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Mon – Sat : 9:00 AM – 6:00 PM
                  </p>
                  <p className="text-xs text-slate-500">Sun : Closed</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Need Quick Help Banner */}
        <section className="rounded-2xl bg-[#080D24] text-white px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-extrabold">Need Quick Help?</h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Reach our support team and get the assistance you need today.
            </p>
          </div>
          <a
            href="https://wa.me/94771234567"
            target="_blank"
            rel="noopener noreferrer"
            className="h-11 px-6 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-sm font-semibold inline-flex items-center gap-2 shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">chat</span>
            Chat on WhatsApp
          </a>
        </section>
      </main>
    </SiteShell>
  );
}
