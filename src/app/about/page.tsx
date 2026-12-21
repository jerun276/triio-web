import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";

export default function AboutPage() {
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
            <span className="text-white font-semibold">About Us</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            About Us
          </h1>
          <p className="text-sm sm:text-base text-slate-300 max-w-lg">
            Building a smarter and more connected marketplace for automotive
            parts.
          </p>
        </div>
      </section>

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-10">
        {/* Story / Vision / Mission */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-3 rounded-2xl overflow-hidden bg-[#080D24] relative min-h-[200px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hero-car.jpg"
              alt="Thriio Automotive"
              className="w-full h-full object-cover opacity-85"
            />
          </div>

          <div className="lg:col-span-3 flex flex-col justify-center space-y-3">
            <div className="w-8 h-1 rounded-full bg-[#5B3DF5]" />
            <h2 className="text-2xl font-extrabold text-[#0F172A]">
              Our Story
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Thriio is an online marketplace built to make buying and selling
              automotive parts simple, reliable, and efficient. We connect
              vehicle owners, mechanics, and garage businesses with easy access
              to genuine parts at the right price.
            </p>
          </div>

          <div className="lg:col-span-3 bg-[#F3EFFE] border border-indigo-100 rounded-2xl p-6 space-y-3">
            <div className="w-11 h-11 rounded-xl bg-white text-[#5B3DF5] flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[24px]">
                track_changes
              </span>
            </div>
            <h3 className="text-lg font-extrabold text-[#0F172A]">
              Our Vision
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              To be the most trusted and preferred automotive parts marketplace,
              empowering drivers and garages with seamless access to verified
              components.
            </p>
          </div>

          <div className="lg:col-span-3 bg-[#E6F8F5] border border-teal-100 rounded-2xl p-6 space-y-3">
            <div className="w-11 h-11 rounded-xl bg-white text-teal-600 flex items-center justify-center shadow-sm">
              <span className="material-symbols-outlined text-[24px]">flag</span>
            </div>
            <h3 className="text-lg font-extrabold text-[#0F172A]">
              Our Mission
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              To connect buyers and sellers through a secure, transparent, and
              technology-driven platform that makes parts sourcing faster,
              easier, and more reliable.
            </p>
          </div>
        </section>

        {/* What We Stand For */}
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[#0F172A]">
            What We Stand For
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { icon: "verified_user", title: "Trust & Reliability", desc: "Verified sellers and quality parts.", color: "bg-[#F1F0FF] text-[#5B3DF5]" },
              { icon: "bolt", title: "Convenience", desc: "Find, compare, and order easily.", color: "bg-[#F1F0FF] text-[#5B3DF5]" },
              { icon: "handshake", title: "Fair & Transparent", desc: "Clear information and better deals.", color: "bg-[#F1F0FF] text-[#5B3DF5]" },
              { icon: "groups", title: "Community", desc: "Connecting buyers, sellers, and garages.", color: "bg-[#F1F0FF] text-[#5B3DF5]" },
              { icon: "eco", title: "Sustainability", desc: "Keeping vehicles on the road longer.", color: "bg-emerald-50 text-emerald-600" },
            ].map((v) => (
              <div
                key={v.title}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2.5"
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${v.color}`}
                >
                  <span className="material-symbols-outlined text-[24px]">
                    {v.icon}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#0F172A]">{v.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {v.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Stats Strip */}
        <section className="rounded-2xl bg-gradient-to-r from-[#EEF2FF] via-[#F3EFFE] to-[#E6F4F9] border border-indigo-100 p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: "groups", value: "10K+", label: "Active Buyers" },
            { icon: "inventory_2", value: "100K+", label: "Parts Listings" },
            { icon: "storefront", value: "500+", label: "Registered Garages" },
            { icon: "location_on", value: "25", label: "Districts Coverage" },
          ].map((s) => (
            <div key={s.label} className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-[#5B3DF5] shrink-0">
                <span className="material-symbols-outlined text-[26px]">
                  {s.icon}
                </span>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#5B3DF5]">
                  {s.value}
                </p>
                <p className="text-xs text-slate-600">{s.label}</p>
              </div>
            </div>
          ))}
        </section>

        {/* Bottom Banner */}
        <section className="rounded-2xl bg-[#080D24] text-white px-6 sm:px-10 py-7 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-xl sm:text-2xl font-extrabold">
              Powering a Connected{" "}
              <span className="text-[#8B7BFF]">Automotive Community</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Trusted parts. Trusted garages. A smarter way to keep you moving.
            </p>
          </div>
          <Link
            href="/browse"
            className="h-11 px-6 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#7C5CFC] text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0"
          >
            Browse Parts →
          </Link>
        </section>
      </main>
    </SiteShell>
  );
}
