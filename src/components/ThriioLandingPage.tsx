import Link from "next/link";
import ThriioPitchHero from "@/sections/create-slides-that-win/App.jsx";
import "@/sections/create-slides-that-win/style.css";
import { RepairShowcase } from "@/components/landing/RepairShowcase";
import { ADMIN_URL, OPERATIONS_URL, PRO_URL, RENTALS_URL } from "@/components/landing/links";
import { SiteHeader } from "@/components/landing/SiteHeader";
import { ScrollReveal } from "@/components/landing/ScrollReveal";
import "@/components/landing/landing.css";

const ICONS = {
  car: "M5 17H3v-5l2-5h11l3 5 2 1v4h-2M9 17h6M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM4 12h15",
  barcode: "M4 6v12M8 6v12M11 6v12M15 6v12M17 6v12M20 6v12",
  hash: "M5 9h14M5 15h14M10 4 8 20M16 4l-2 16",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  check: "m5 12 5 5 9-10",
  cart: "M3 4h2l2.5 11h10l2.5-8H6M9 20h.01M17 20h.01",
  phone: "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm3 15h2",
  monitor: "M3 5h18v11H3zM9 20h6M12 16v4",
  wrench: "M14.5 6.5a4 4 0 0 0 5 5L11 20a2.1 2.1 0 0 1-3-3l8.500-8.500M14.500 6.500 18 3a5 5 0 0 0-6 6",
  shield: "M12 3 5 6v5c0 5 3.500 8.500 7 10 3.500-1.500 7-5 7-10V6l-7-3Zm-3 9 2 2 4-4",
  lock: "M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3",
  flag: "M5 21V4m0 0h12l-2 4 2 4H5",
  key: "M14 10a5 5 0 1 0-4.9 4H11v2h2v2h3v-3l-2.4-2.4c.3-.8.4-1.7.4-2.6ZM8 8h.01",
  clipboard: "M9 4h6v3H9zM9 5H6v16h12V5h-3M9 12h6M9 16h4",
  users: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-6 9a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6m2 3a6 6 0 0 1 3 6",
};

function Icon({ name, className = "h-5 w-5" }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={ICONS[name]} />
    </svg>
  );
}

const SEARCH_METHODS = [
  {
    icon: "car",
    title: "By vehicle",
    text: "Choose your make, model and year to narrow the catalogue to parts listed for your car.",
  },
  {
    icon: "barcode",
    title: "By registration plate",
    text: "Enter your number plate to look up the matching make, model and year.",
  },
  {
    icon: "hash",
    title: "By OEM number",
    text: "Already have the reference stamped on the old part? Search for it directly.",
  },
] as const;

const PRODUCTS: Array<{
  eyebrow: string;
  title: string;
  icon: keyof typeof ICONS;
  text: string;
  points: string[];
  links?: { href: string; label: string }[];
  note?: string;
}> = [
  {
    eyebrow: "Web marketplace",
    title: "Thriio Parts",
    icon: "cart",
    text: "Buy car parts, or sell your own stock.",
    points: ["Search by vehicle, plate or OEM number", "Order tracking and part requests", "Seller listings and payouts"],
    links: [
      { href: "/shop", label: "Shop parts" },
      { href: "/seller", label: "Sell parts" },
    ],
  },
  {
    eyebrow: "Mobile app · Drivers and fleets",
    title: "Thriio Customer App",
    icon: "phone",
    text: "Post your damage once and compare repair quotes.",
    points: ["Photo damage requests", "Side-by-side quotes", "Live chat and repair tracking"],
    note: "Coming soon to the App Store and Google Play",
  },
  {
    eyebrow: "Web portal · Workshops",
    title: "Thriio Pro",
    icon: "monitor",
    text: "Find local repair jobs and manage them in one place.",
    points: ["Requests within your service radius", "Bids, orders and payouts", "Portfolio and Google reviews"],
    links: [{ href: PRO_URL, label: "Open workshop portal" }],
  },
  {
    eyebrow: "Mobile app · Mechanics",
    title: "Thriio Pro Mechanic",
    icon: "wrench",
    text: "Run your jobs from the workshop floor.",
    points: ["Bid on the go", "Chat with customers", "Update repair milestones"],
    note: "Coming soon to the App Store and Google Play",
  },
  {
    eyebrow: "Web app · Renters",
    title: "Thriio Rentals",
    icon: "key",
    text: "Book a car from your phone or computer.",
    points: ["Branch and date search", "Price breakdown before booking", "Manage or cancel your booking"],
    links: RENTALS_URL ? [{ href: `${RENTALS_URL}/cars`, label: "Browse cars" }] : undefined,
    note: RENTALS_URL ? undefined : "Online booking coming soon",
  },
  {
    eyebrow: "Web portal · Rental teams",
    title: "Thriio Operations",
    icon: "clipboard",
    text: "Run your fleet, bookings and branches.",
    points: ["Online and walk-in bookings", "Rate plans, deposits and handovers", "Branch reports"],
    links: OPERATIONS_URL ? [{ href: `${OPERATIONS_URL}/login`, label: "Staff login" }] : undefined,
    note: OPERATIONS_URL ? undefined : "For rental company staff",
  },
];

const RENTAL_STEPS = [
  { title: "Search and choose", text: "Pick your pickup and return branches, with exact dates and times." },
  { title: "Upload documents", text: "Send your driving licence and ID or passport from your phone." },
  { title: "Confirm and pay", text: "Pay online or at pickup, depending on the rate." },
  { title: "Inspect and drive", text: "The car is checked and the deposit taken at the branch counter." },
];

const RENTAL_FEATURES = [
  { title: "One-way rentals", text: "Return to a different branch where the route is offered. A drop-off fee may apply." },
  { title: "Clear pricing", text: "Daily rate, VAT, mileage and security deposit are shown before you book." },
  { title: "Book for someone else", text: "Reserve for another driver, and add extra drivers." },
  { title: "Support on your booking", text: "Open a ticket and message the branch directly." },
];

const MILESTONES = [
  "Vehicle drop-off",
  "Diagnostic and teardown",
  "Parts procurement",
  "Repair in progress",
  "Quality inspection",
  "Ready for pickup",
];

const PILLARS: Array<{ icon: keyof typeof ICONS; title: string; text: string }> = [
  { icon: "shield", title: "Verified workshops", text: "Every garage passes a three-document check before it can place a bid." },
  { icon: "lock", title: "20/80 payment protection", text: "Repair customers pay 20% to book and 80% once the work is completed." },
  { icon: "flag", title: "Dispute handling", text: "If a repair issue is reported, the payout is frozen while our team reviews it." },
  { icon: "users", title: "Individuals and fleets", text: "Private car owners and companies can both use Thriio." },
];

const MAKES = ["Audi", "BMW", "Citroën", "Mercedes-Benz", "Peugeot", "Renault", "Toyota", "Volkswagen"];

const FAQS = [
  {
    q: "How do repair quotes work?",
    a: "Post photos and details of the damage in the Customer App. Once the request is reviewed, verified workshops nearby send quotes with a price, duration and available drop-off times.",
  },
  {
    q: "When do I pay for a repair?",
    a: "You pay a 20% deposit when you choose a workshop and the remaining 80% when your vehicle is ready. Payments are processed by Stripe.",
  },
  {
    q: "What do I need to rent a car?",
    a: "A driving licence and a national ID card or passport, uploaded front and back. A proof of address is optional.",
  },
  {
    q: "Can I return a rental car to a different branch?",
    a: "Yes, where a one-way route is available between the two branches. Any drop-off fee is shown in your quote.",
  },
  {
    q: "How do I know a part will fit my car?",
    a: "Search using your vehicle details, number plate or the OEM number on the old part, then check the compatibility listed on the part page. If you are still unsure, contact support before ordering.",
  },
  {
    q: "Are the parts new or used?",
    a: "Listings can be new, used or refurbished. The condition is shown on each listing so you know what you are buying.",
  },
  {
    q: "What if I can't find the part I need?",
    a: "Post a part request from your account. Sellers can respond with an offer.",
  },
  {
    q: "What if something goes wrong with my order?",
    a: "You can open a dispute from the order, or raise a support ticket from your account.",
  },
  {
    q: "Can I sell my own parts?",
    a: "Yes. Open the seller area to create listings, add photos and manage your orders.",
  },
];

const FOOTER = [
  {
    title: "Parts",
    links: [
      { label: "Shop parts", href: "/shop" },
      { label: "Sell parts", href: "/seller" },
      { label: "Track an order", href: "/orders" },
      { label: "My account", href: "/account" },
    ],
  },
  {
    title: "Repairs and rentals",
    links: [
      { label: "Repair quotes", href: "#repairs" },
      { label: "Workshop portal", href: PRO_URL },
      { label: "Rent a car", href: RENTALS_URL || "#rentals" },
      ...(OPERATIONS_URL ? [{ label: "Rental operations", href: `${OPERATIONS_URL}/login` }] : []),
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Our services", href: "#products" },
      { label: "Why Thriio", href: "#about" },
      { label: "Common questions", href: "#faq" },
    ],
  },
];

const eyebrow = "font-label-caps text-xs font-semibold uppercase tracking-[0.18em]";
const heading = "font-headline-lg text-3xl font-bold tracking-tight sm:text-4xl";
const container = "mx-auto max-w-[1200px] px-5 sm:px-8";

export function ThriioLandingPage() {
  return (
    <div className="min-h-screen bg-white text-[#022457]">
      <a href="#main" className="sr-only z-[60] rounded-lg bg-white px-4 py-3 text-sm font-semibold focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <SiteHeader />

      {/* Hero */}
      <div className="create-slides-that-win-root">
        <ThriioPitchHero />
      </div>

      <ScrollReveal />
      <main id="main">
        {/* Products */}
        <section id="products" aria-labelledby="products-title" className="scroll-mt-20 border-b border-slate-200 py-20">
          <div className={container}>
            <div data-reveal className="mx-auto max-w-2xl text-center">
            <p className={`${eyebrow} text-[#0B8577]`}>One brand, three services</p>
            <h2 id="products-title" className={`${heading} mt-3`}>Parts, repairs and rentals</h2>
            <p className="mt-3 text-slate-600">
              A parts marketplace, a repair quote platform and a car rental service.
            </p>
            </div>
            <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {PRODUCTS.map((product, i) => (
                <li key={product.title} data-reveal style={{ "--reveal-delay": `${(i % 3) * 120}ms` } as React.CSSProperties} className="flex">
                  <div className="lift flex w-full flex-col rounded-3xl border border-slate-200 bg-gradient-to-b from-[#F5F3FF] to-white p-8">
                  <span className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-chassis-dark text-accent">
                    <Icon name={product.icon} className="h-7 w-7" />
                  </span>
                  <p className={`${eyebrow} text-[#6954D9]`}>{product.eyebrow}</p>
                  <h3 className="font-headline-md mt-3 text-2xl font-bold">{product.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{product.text}</p>
                  <ul className="mb-8 mt-6 space-y-3 border-t border-slate-200 pt-6">
                    {product.points.map((point) => (
                      <li key={point} className="flex gap-3 text-sm">
                        <Icon name="check" className="h-5 w-5 shrink-0 text-[#0B8577]" />
                        {point}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap gap-x-6 gap-y-3">
                    {product.links?.map((link) => (
                      <Link key={link.href} href={link.href} className="inline-flex items-center gap-2 text-sm font-semibold text-[#022457] hover:text-[#0B8577]">
                        {link.label} <Icon name="arrow" className="h-4 w-4" />
                      </Link>
                    ))}
                    {product.note && <p className="text-sm font-medium text-slate-500">{product.note}</p>}
                  </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Parts search */}
        <section id="services" aria-labelledby="find-title" className="scroll-mt-20 bg-[#F8FAFC] py-20">
          <div className={container}>
            <p className={`${eyebrow} text-[#0B8577]`}>Thriio Parts</p>
            <h2 id="find-title" className={`${heading} mt-3`}>Three ways to find a part</h2>
            <ul className="mt-10 grid gap-5 md:grid-cols-3">
              {SEARCH_METHODS.map((method, i) => (
                <li key={method.title} data-reveal style={{ "--reveal-delay": `${i * 120}ms` } as React.CSSProperties} className="flex">
                  <div className="lift w-full rounded-2xl border border-slate-200 bg-white p-7">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-chassis-dark text-accent">
                    <Icon name={method.icon} className="h-6 w-6" />
                  </span>
                  <h3 className="font-headline-md mt-6 text-xl font-bold">{method.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{method.text}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-14">
              <p className={`${eyebrow} text-slate-500`}>Popular makes</p>
              <div className="brand-marquee-wrap brand-marquee-fade mt-6 overflow-hidden">
                <div className="brand-marquee-track">
                  {[false, true].map((copy) => (
                    <ul key={String(copy)} aria-hidden={copy} className={`flex shrink-0 flex-wrap justify-center gap-x-16 gap-y-3 pr-16 ${copy ? "marquee-copy" : ""}`}>
                      {MAKES.map((make) => (
                        <li key={make} className="font-headline-md whitespace-nowrap text-2xl font-bold text-slate-400">{make}</li>
                      ))}
                    </ul>
                  ))}
                </div>
              </div>
              <p className="mt-4 text-xs text-slate-500">
                Make names are used to describe compatibility only. Thriio is not affiliated with these manufacturers.
              </p>
            </div>
          </div>
        </section>

        {/* Repairs */}
        <section id="repairs" aria-labelledby="repairs-title" className="repair-bg scroll-mt-20 py-24 text-white">
          <div className={container}>
            <div data-reveal>
              <p className={`${eyebrow} text-accent`}>Thriio Repairs</p>
              <h2 id="repairs-title" className={`${heading} mt-3 max-w-2xl`}>Car repair quotes from verified garages</h2>
            </div>
            <RepairShowcase />

            <div data-reveal className="mt-20">
              <h3 className="font-headline-md text-xl font-bold">Six milestones you can follow live</h3>
              <ol className="mt-8 grid gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
                {MILESTONES.map((milestone, i) => (
                  <li key={milestone} style={{ "--step": i } as React.CSSProperties} className="milestone relative border-t-2 border-white/15 pt-4">
                    <span className="font-label-caps text-sm font-semibold text-accent">0{i + 1}</span>
                    <p className="mt-2 text-sm font-semibold">{milestone}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Rentals */}
        <section id="rentals" aria-labelledby="rentals-title" className="scroll-mt-20 bg-[#E6F8F5] py-24">
          <div className={container}>
            <div data-reveal>
              <p className={`${eyebrow} text-[#087F73]`}>Thriio Rentals</p>
              <h2 id="rentals-title" className={`${heading} mt-3 max-w-2xl`}>Rent a car in four steps</h2>
              <p className="mt-3 max-w-xl text-slate-600">Book online, then collect your car from the branch.</p>
            </div>

            <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {RENTAL_STEPS.map((step, i) => (
                <li key={step.title} data-reveal style={{ "--reveal-delay": `${i * 110}ms` } as React.CSSProperties} className="flex">
                  <div className="lift w-full rounded-2xl border border-[#BFE9E2] bg-white p-7">
                    <span className="font-label-caps flex h-11 w-11 items-center justify-center rounded-full bg-chassis-dark text-sm font-semibold text-accent">
                      0{i + 1}
                    </span>
                    <h3 className="font-headline-sm mt-5 text-lg font-bold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <ul data-reveal className="mt-14 grid gap-x-8 gap-y-8 border-t border-[#BFE9E2] pt-10 sm:grid-cols-2 lg:grid-cols-4">
              {RENTAL_FEATURES.map((feature) => (
                <li key={feature.title}>
                  <h3 className="flex items-center gap-2 font-semibold">
                    <Icon name="check" className="h-5 w-5 shrink-0 text-[#087F73]" />
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.text}</p>
                </li>
              ))}
            </ul>

            <div className="mt-10">
              {RENTALS_URL ? (
                <Link href={`${RENTALS_URL}/cars`} className="inline-flex h-13 items-center gap-2 rounded-lg bg-chassis-dark px-7 font-semibold text-white">
                  Browse available cars <Icon name="arrow" />
                </Link>
              ) : (
                <p className="text-sm font-semibold text-[#087F73]">Online booking is coming soon.</p>
              )}
            </div>
          </div>
        </section>

        {/* Why Thriio */}
        <section id="about" aria-labelledby="about-title" className="scroll-mt-20 bg-[#F8FAFC] py-20">
          <div className={container}>
            <h2 id="about-title" className={heading}>Why Thriio</h2>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {PILLARS.map((pillar, i) => (
                <li key={pillar.title} data-reveal style={{ "--reveal-delay": `${i * 100}ms` } as React.CSSProperties} className="flex">
                  <div className="lift w-full rounded-2xl border border-slate-200 bg-white p-7">
                  <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F0EDFF] text-[#6954D9]">
                    <Icon name={pillar.icon} className="h-6 w-6" />
                  </span>
                  <h3 className="font-headline-sm text-lg font-bold">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{pillar.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="scroll-mt-20 border-t border-slate-200 py-20">
          <div className={`${container} grid gap-10 lg:grid-cols-[1fr_2fr]`}>
            <h2 id="faq-title" className={heading}>Common questions</h2>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {FAQS.map((faq) => (
                <details key={faq.q} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-semibold [&::-webkit-details-marker]:hidden">
                    {faq.q}
                    <span aria-hidden="true" className="text-2xl font-normal text-slate-400 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="max-w-2xl pb-5 text-sm leading-relaxed text-slate-600">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Closing call to action */}
        <section aria-label="Get started" className="py-20">
          <div className={`${container} grid gap-5 lg:grid-cols-2`}>
            <div data-reveal className="rounded-3xl bg-[#F0EDFF] p-10">
              <h2 className={heading}>Parts, a repair or a rental?</h2>
              <p className="mt-3 text-slate-600">Shop parts today. The repair app and online car booking are coming soon.</p>
              <Link href="/shop" className="mt-8 inline-flex h-13 items-center gap-2 rounded-lg bg-accent px-7 font-semibold text-chassis-dark transition-colors hover:bg-[#2FD3BF]">
                Shop parts <Icon name="arrow" />
              </Link>
            </div>
            <div data-reveal className="cta-shift rounded-3xl p-10 text-white">
              <h2 className={heading}>Own a garage or body shop?</h2>
              <p className="mt-3 text-slate-300">Get verified and bid on repair requests near you.</p>
              <Link href={PRO_URL} className="mt-8 inline-flex h-13 items-center gap-2 rounded-lg bg-accent px-7 font-semibold text-chassis-dark transition-colors hover:bg-[#2FD3BF]">
                Join Thriio Pro <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-chassis-dark text-sm text-slate-400">
        <div className={`${container} grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]`}>
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/triio-logo-white.svg" alt="Thriio" className="h-8 w-auto" />
            <p className="mt-5 max-w-xs leading-relaxed">
              Car parts, repair quotes and car rentals for drivers and businesses.
            </p>
          </div>
          {FOOTER.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className={`${eyebrow} text-white`}>{column.title}</h2>
              <ul className="mt-5 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="transition-colors hover:text-accent">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="border-t border-white/10">
          <div className={`${container} flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between`}>
            <p>© 2026 Thriio. All rights reserved.</p>
            <Link href={ADMIN_URL} className="hover:text-white">Staff access</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
