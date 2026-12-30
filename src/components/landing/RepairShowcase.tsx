"use client";

import { useState } from "react";

const FLOWS = {
  drivers: {
    label: "For drivers",
    steps: [
      { title: "Snap and post", text: "Upload photos of the damage with your vehicle details and location." },
      { title: "Compare and book", text: "Choose a verified garage and a drop-off slot, then pay a 20% deposit." },
      { title: "Track and pick up", text: "Follow the repair live and pay the remaining 80% when it is done." },
    ],
  },
  workshops: {
    label: "For workshops",
    steps: [
      { title: "Get verified", text: "Submit your business registration, liability insurance and ID." },
      { title: "Bid on local jobs", text: "See reviewed requests nearby, with photos and a budget cap." },
      { title: "Repair and get paid", text: "Update milestones, chat with the customer and follow your payout." },
    ],
  },
};

const QUOTES = [
  { name: "Garage A", price: "€420", time: "1 day 4 h", extra: "Courtesy car" },
  { name: "Garage B", price: "€385", time: "2 days", extra: "Drop-off tomorrow" },
  { name: "Garage C", price: "€460", time: "1 day", extra: "Courtesy car" },
];

export function RepairShowcase() {
  const [active, setActive] = useState<keyof typeof FLOWS>("drivers");

  return (
    <div className="mt-12 grid items-start gap-12 lg:grid-cols-[1.1fr_0.9fr]">
      <div>
        <div role="group" aria-label="Choose who you are" className="inline-flex rounded-full border border-white/15 bg-white/5 p-1">
          {(Object.keys(FLOWS) as Array<keyof typeof FLOWS>).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={active === key}
              onClick={() => setActive(key)}
              className={`cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                active === key ? "bg-accent text-chassis-dark" : "text-slate-300 hover:text-white"
              }`}
            >
              {FLOWS[key].label}
            </button>
          ))}
        </div>

        <ol key={active} className="mt-8 space-y-4">
          {FLOWS[active].steps.map((step, i) => (
            <li key={step.title} className="rise flex gap-5 rounded-2xl border border-white/10 bg-white/5 p-5" style={{ animationDelay: `${i * 90}ms` }}>
              <span className="font-label-caps flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/15 text-sm font-semibold text-accent">
                {i + 1}
              </span>
              <div>
                <h3 className="font-semibold text-white">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div data-reveal className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
        <div className="flex items-center justify-between gap-4">
          <p className="font-semibold text-white">Front bumper repair</p>
          <span className="font-label-caps rounded-full border border-white/15 px-3 py-1 text-[10px] uppercase tracking-wider text-slate-300">
            Example
          </span>
        </div>
        <ul className="mt-5 space-y-3">
          {QUOTES.map((quote, i) => (
            <li key={quote.name} className="quote-card flex items-center justify-between gap-4 rounded-2xl bg-white p-4 text-[#022457]" style={{ animationDelay: `${i * 1.6}s` }}>
              <div>
                <p className="text-sm font-bold">{quote.name}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {quote.time} · {quote.extra}
                </p>
              </div>
              <p className="font-headline-md text-xl font-bold tabular-nums">{quote.price}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-slate-400">Compare price, duration and appointment times side by side.</p>
      </div>
    </div>
  );
}
