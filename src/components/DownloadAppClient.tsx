import { SiteShell } from "@/components/SiteShell";

export function DownloadAppClient() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="relative bg-[#080D24] text-white overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-[25%] w-96 h-96 rounded-full bg-[#5B3DF5]/35 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-[15%] w-80 h-80 rounded-full bg-[#11B7A3]/25 blur-[100px]"
        />

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-slate-200">
              <span className="material-symbols-outlined text-[16px] text-[#8270F5]">
                smartphone
              </span>
              Thriio Mobile App • Coming Soon
            </span>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
              Download the
              <br />
              <span className="bg-gradient-to-r from-[#8B7BFF] via-[#7C5CFC] to-[#11B7A3] bg-clip-text text-transparent">
                Thriio App
              </span>
            </h1>

            <p className="text-base text-slate-300 max-w-md leading-relaxed">
              Find, buy, and sell automotive parts anytime, anywhere with our
              mobile app.
            </p>

            <div className="flex flex-wrap gap-3">
              <a
                href="#app-features"
                className="h-12 px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 inline-flex items-center gap-2.5 text-sm font-semibold"
              >
                <span className="material-symbols-outlined text-[24px]">
                  android
                </span>
                <span className="text-left leading-tight">
                  <span className="block text-[10px] text-slate-300 font-normal">
                    GET IT ON
                  </span>
                  Google Play
                </span>
              </a>
              <a
                href="#app-features"
                className="h-12 px-5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 inline-flex items-center gap-2.5 text-sm font-semibold"
              >
                <span className="material-symbols-outlined text-[24px]">
                  phone_iphone
                </span>
                <span className="text-left leading-tight">
                  <span className="block text-[10px] text-slate-300 font-normal">
                    Download on the
                  </span>
                  App Store
                </span>
              </a>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <div className="w-20 h-20 rounded-2xl bg-white p-2 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[56px] text-[#080D24]">
                  qr_code_2
                </span>
              </div>
              <div>
                <p className="text-sm font-bold text-white">Scan &amp; Download</p>
                <p className="text-xs text-slate-300 max-w-[200px]">
                  Scan this QR code with your mobile camera to get the Thriio
                  app.
                </p>
              </div>
            </div>
          </div>

          {/* Right Stylized Phone Preview Cards */}
          <div className="lg:col-span-6 flex items-center justify-center gap-4 sm:gap-6">
            <div className="w-48 sm:w-56 rounded-[36px] border-4 border-[#8270F5]/60 bg-[#0B1230] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.5)] flex flex-col items-center text-center gap-4 min-h-[340px] justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/triio-logo-dark.svg"
                alt="Thriio"
                className="h-10 w-auto object-contain"
              />
              <p className="text-xs text-slate-300">
                Right Parts.
                <br />
                Smarter Connections.
              </p>
              <div className="w-full h-28 rounded-2xl overflow-hidden border border-white/10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/hero-car.jpg"
                  alt="Car preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="hidden sm:flex w-52 sm:w-60 rounded-[36px] border-4 border-white/25 bg-white text-[#0F172A] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.5)] flex-col gap-3 min-h-[360px]">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#5B3DF5]">Thriio</span>
                <span className="material-symbols-outlined text-[18px]">
                  shopping_cart
                </span>
              </div>
              <div className="h-8 rounded-full bg-slate-100 px-3 flex items-center gap-1.5 text-[10px] text-slate-500">
                <span className="material-symbols-outlined text-[14px]">
                  search
                </span>
                Search parts...
              </div>
              <div className="rounded-xl bg-[#080D24] text-white p-3 text-xs font-bold">
                Find the Right Parts for Your Vehicle
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-center">
                {["Engine", "Brakes", "Suspension", "Electrical"].map((c) => (
                  <div
                    key={c}
                    className="rounded-xl bg-[#F3EFFE] text-[#5B3DF5] py-2.5"
                  >
                    {c}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Strip */}
      <main
        id="app-features"
        className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8"
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { icon: "search", title: "Find Parts Easily", desc: "Search by vehicle, category, or part name." },
            { icon: "shopping_cart", title: "Buy Securely", desc: "Safe payments and order tracking." },
            { icon: "storefront", title: "Sell Your Parts", desc: "List your parts and reach more buyers." },
            { icon: "directions_car", title: "Manage Vehicles", desc: "Save your vehicles and get compatible parts." },
            { icon: "notifications_active", title: "Get Updates", desc: "Order, price, and offer notifications in real time." },
          ].map((f) => (
            <div
              key={f.title}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-2 shadow-[0_2px_10px_rgba(2,36,87,0.03)]"
            >
              <div className="w-11 h-11 rounded-xl bg-[#F1F0FF] text-[#5B3DF5] flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">
                  {f.icon}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#0F172A]">{f.title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>

        <section className="rounded-2xl bg-[#080D24] text-white px-6 sm:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              Get the Thriio App Now!
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              A smarter and faster way to buy and sell automotive parts.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <span className="px-4 py-2 rounded-xl border border-white/25 bg-white/10 text-xs font-semibold">
              Google Play
            </span>
            <span className="px-4 py-2 rounded-xl border border-white/25 bg-white/10 text-xs font-semibold">
              App Store
            </span>
          </div>
        </section>
      </main>
    </SiteShell>
  );
}
