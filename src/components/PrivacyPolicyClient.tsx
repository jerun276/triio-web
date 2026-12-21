"use client";

import Link from "next/link";
import { useState } from "react";
import { SiteShell } from "./SiteShell";

const SECTIONS = [
  { id: "overview", label: "Overview", icon: "description" },
  { id: "collect", label: "Information We Collect", icon: "folder_shared" },
  { id: "use", label: "How We Use Your Information", icon: "verified_user" },
  { id: "sharing", label: "Information Sharing", icon: "share" },
  { id: "security", label: "Data Security", icon: "lock" },
  { id: "rights", label: "Your Rights", icon: "person" },
  { id: "cookies", label: "Cookies", icon: "cookie" },
  { id: "updates", label: "Policy Updates", icon: "update" },
  { id: "contact", label: "Contact Us", icon: "mail" },
];

export function PrivacyPolicyClient() {
  const [activeId, setActiveId] = useState("overview");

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
            <span className="text-white font-semibold">Privacy Policy</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-lg">
            How we collect, use, protect, and handle your information at Thriio.
          </p>
        </div>
      </section>

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sticky Sidebar */}
          <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/90 p-4 space-y-1 sticky top-20">
            <h2 className="text-base font-extrabold text-[#0F172A] px-3 py-2">
              In This Policy
            </h2>
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                onClick={() => setActiveId(s.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
                  activeId === s.id
                    ? "bg-[#5B3DF5] text-white"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {s.icon}
                </span>
                {s.label}
              </a>
            ))}
          </aside>

          {/* Right Content */}
          <div className="lg:col-span-9 space-y-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F1F0FF] text-[#5B3DF5] text-xs font-semibold">
              <span className="material-symbols-outlined text-[15px]">
                verified_user
              </span>
              Last Updated: 02 Dec 2026
            </span>

            <section id="overview" className="scroll-mt-24 space-y-2">
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                1. Overview
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                This Privacy Policy explains how Thriio collects, uses, stores,
                and protects your personal information when you use our website,
                mobile app, or related services. By using Thriio, you agree to
                the practices described in this policy.
              </p>
            </section>

            <section id="collect" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                2. Information We Collect
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {[
                  { icon: "person", title: "Account Information", desc: "Name, phone number, email, and profile details." },
                  { icon: "directions_car", title: "Vehicle Information", desc: "Vehicle make, model, and year if you add it." },
                  { icon: "shopping_cart", title: "Transaction Information", desc: "Orders, payments, delivery, and returns." },
                  { icon: "bar_chart", title: "Usage Information", desc: "Pages visited, popular parts, and device details." },
                ].map((c) => (
                  <div
                    key={c.title}
                    className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#F1F0FF] text-[#5B3DF5] flex items-center justify-center">
                      <span className="material-symbols-outlined text-[20px]">
                        {c.icon}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#0F172A]">
                      {c.title}
                    </h3>
                    <p className="text-xs text-slate-500">{c.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="use" className="scroll-mt-24 space-y-3">
              <h2 className="text-xl font-extrabold text-[#0F172A]">
                3. How We Use Your Information
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {[
                  { icon: "shopping_cart", text: "Provide and manage our services." },
                  { icon: "notifications", text: "Process orders and payments." },
                  { icon: "headset_mic", text: "Provide customer support." },
                  { icon: "campaign", text: "Send important updates and offers." },
                  { icon: "settings", text: "Improve platform performance." },
                ].map((u) => (
                  <div
                    key={u.text}
                    className="bg-white rounded-xl border border-slate-200/80 p-3.5 flex items-start gap-2.5 text-xs text-slate-600"
                  >
                    <span className="material-symbols-outlined text-[#5B3DF5] text-[18px] shrink-0">
                      {u.icon}
                    </span>
                    <span>{u.text}</span>
                  </div>
                ))}
              </div>
            </section>

            <div className="grid md:grid-cols-3 gap-4">
              <section
                id="sharing"
                className="scroll-mt-24 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2"
              >
                <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#5B3DF5] text-[20px]">
                    share
                  </span>
                  4. Information Sharing
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  We do not sell your personal information. We only share data
                  with trusted service providers (payments, delivery, cloud
                  hosting) to operate the marketplace.
                </p>
              </section>
              <section
                id="security"
                className="scroll-mt-24 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2"
              >
                <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#5B3DF5] text-[20px]">
                    lock
                  </span>
                  5. Data Security
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  We use industry-standard safeguards including encryption and
                  strict access controls to protect your account and data.
                </p>
              </section>
              <section
                id="rights"
                className="scroll-mt-24 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2"
              >
                <h3 className="text-base font-extrabold text-[#0F172A] flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#5B3DF5] text-[20px]">
                    person
                  </span>
                  6. Your Rights
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  You may access, update, or request deletion of your personal
                  information at any time by contacting our support team.
                </p>
              </section>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <section
                id="cookies"
                className="scroll-mt-24 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-1.5"
              >
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  7. Cookies
                </h3>
                <p className="text-xs text-slate-600">
                  We use cookies to improve functionality and analyse usage.{" "}
                  <Link
                    href="/cookie-preferences"
                    className="text-[#5B3DF5] font-semibold hover:underline"
                  >
                    Manage preferences
                  </Link>
                  .
                </p>
              </section>
              <section
                id="updates"
                className="scroll-mt-24 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-1.5"
              >
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  8. Policy Updates
                </h3>
                <p className="text-xs text-slate-600">
                  We may update this policy from time to time. The latest
                  version is always published on this page.
                </p>
              </section>
              <section
                id="contact"
                className="scroll-mt-24 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-1.5"
              >
                <h3 className="text-sm font-extrabold text-[#0F172A]">
                  9. Contact Us
                </h3>
                <p className="text-xs text-slate-600">
                  Questions? Email{" "}
                  <span className="font-semibold text-[#5B3DF5]">
                    privacy@thriio.lk
                  </span>
                  .
                </p>
              </section>
            </div>
          </div>
        </div>
      </main>
    </SiteShell>
  );
}
