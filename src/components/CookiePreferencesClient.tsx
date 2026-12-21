"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SiteShell } from "./SiteShell";

interface CookiePrefs {
  analytics: boolean;
  marketing: boolean;
  preference: boolean;
}

const STORAGE_KEY = "triio_cookie_prefs";

export function CookiePreferencesClient() {
  const [prefs, setPrefs] = useState<CookiePrefs>({
    analytics: true,
    marketing: false,
    preference: true,
  });
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CookiePrefs>;
        queueMicrotask(() =>
          setPrefs({
            analytics: Boolean(parsed.analytics ?? true),
            marketing: Boolean(parsed.marketing ?? false),
            preference: Boolean(parsed.preference ?? true),
          })
        );
      }
    } catch {
      // ignore
    }
  }, []);

  function persist(next: CookiePrefs, msg: string) {
    setPrefs(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setSavedMsg(msg);
    window.setTimeout(() => setSavedMsg(null), 2500);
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
            <span className="text-white font-semibold">Cookie Preferences</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Cookie <span className="text-[#8B7BFF]">Preferences</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-lg">
            Manage how we use cookies on Thriio.
          </p>
        </div>
      </section>

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Info Card */}
          <aside className="lg:col-span-3 bg-[#F3EFFE] border border-indigo-100 rounded-3xl p-6 space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#5B3DF5]">
              <span className="material-symbols-outlined text-[36px]">
                cookie
              </span>
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-extrabold text-[#0F172A]">
                About Cookies
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                We use cookies to make Thriio work properly, improve your
                experience, analyse performance, and show relevant offers.
              </p>
            </div>
            <ul className="space-y-2.5 text-xs font-medium text-slate-700">
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#5B3DF5] text-[18px]">
                  verified_user
                </span>
                More personal experience
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#5B3DF5] text-[18px]">
                  bar_chart
                </span>
                Better performance &amp; insights
              </li>
              <li className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#5B3DF5] text-[18px]">
                  settings
                </span>
                Relevant offers and content
              </li>
            </ul>
          </aside>

          {/* Right Controls */}
          <div className="lg:col-span-9 space-y-4">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0F172A]">
                Manage Your Cookie Preferences
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                You can choose which types of cookies to allow and change your
                preferences at any time.
              </p>
            </div>

            {savedMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs sm:text-sm font-medium text-emerald-700">
                {savedMsg}
              </div>
            )}

            {/* Essential */}
            <div className="bg-white rounded-2xl border border-slate-200/90 p-5 flex items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#F1F0FF] text-[#5B3DF5] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">
                    verified_user
                  </span>
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                    Essential Cookies (Required)
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    Necessary for the website to function, such as login,
                    security, and cart features.
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#F1F0FF] text-[#5B3DF5] text-xs font-bold shrink-0">
                Always On
              </span>
            </div>

            {/* Toggleable categories */}
            {[
              {
                key: "analytics" as const,
                icon: "bar_chart",
                title: "Analytics Cookies",
                desc: "Help us understand how visitors use Thriio so we can improve performance and user experience.",
              },
              {
                key: "marketing" as const,
                icon: "campaign",
                title: "Marketing Cookies",
                desc: "Used to show relevant offers, promotions, and part recommendations based on your interests.",
              },
              {
                key: "preference" as const,
                icon: "tune",
                title: "Preference Cookies",
                desc: "Remember your choices such as language, location, and display settings.",
              },
            ].map((item) => {
              const enabled = prefs[item.key];
              return (
                <div
                  key={item.key}
                  className="bg-white rounded-2xl border border-slate-200/90 p-5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-[#F1F0FF] text-[#5B3DF5] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]">
                        {item.icon}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                        {item.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={item.title}
                    onClick={() =>
                      setPrefs((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                    }
                    className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
                      enabled ? "bg-[#5B3DF5]" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        enabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              );
            })}

            {/* Action Bar */}
            <div className="bg-[#F3EFFE] border border-indigo-100 rounded-2xl p-5 flex flex-col gap-3">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    persist(prefs, "Your cookie preferences have been saved.")
                  }
                  className="h-11 px-6 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    check
                  </span>
                  Save Preferences
                </button>
                <button
                  type="button"
                  onClick={() =>
                    persist(
                      { analytics: true, marketing: true, preference: true },
                      "All cookies accepted."
                    )
                  }
                  className="h-11 px-6 rounded-xl bg-white border border-[#5B3DF5] text-[#5B3DF5] hover:bg-[#F5F3FF] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    done_all
                  </span>
                  Accept All Cookies
                </button>
                <button
                  type="button"
                  onClick={() =>
                    persist(
                      { analytics: false, marketing: false, preference: false },
                      "Non-essential cookies rejected."
                    )
                  }
                  className="h-11 px-6 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    close
                  </span>
                  Reject Non-Essential
                </button>
              </div>
              <p className="text-xs text-slate-600 inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-[#5B3DF5]">
                  info
                </span>
                You can update your cookie preferences anytime from this page.
              </p>
            </div>
          </div>
        </div>
      </main>
    </SiteShell>
  );
}
