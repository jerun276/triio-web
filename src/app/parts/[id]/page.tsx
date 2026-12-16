import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PartImage } from "@/components/PartImage";
import {
  backendFetch,
  toProxyMediaUrl,
  type BackendPartPage,
} from "@/lib/backend";

interface PublicPartResponse extends BackendPartPage {
  canonical_url?: string;
  json_ld?: Record<string, unknown>;
}

async function fetchPublicPart(id: string): Promise<PublicPartResponse | null> {
  try {
    const res = await backendFetch(`/public/parts/${encodeURIComponent(id)}`);
    if (!res.ok) return null;
    return (await res.json()) as PublicPartResponse;
  } catch {
    return null;
  }
}

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await props.params;
  const part = await fetchPublicPart(id);
  if (!part) return { title: "Part Not Found | Triio Parts" };

  return {
    title: `${part.title} | Triio Parts`,
    description: part.description.slice(0, 160),
    ...(part.canonical_url
      ? { alternates: { canonical: part.canonical_url } }
      : {}),
  };
}

async function PartLoader(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const part = await fetchPublicPart(id);
  if (!part) notFound();

  const price =
    part.price_cents !== null
      ? `${part.currency === "USD" ? "$" : "€"}${(part.price_cents / 100).toFixed(2)}`
      : "Contact for price";

  return (
    <div className="min-h-screen bg-[#022457] text-slate-100">
      {part.json_ld && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(part.json_ld) }}
        />
      )}

      <header className="border-b border-slate-800 bg-[#022457]/90 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="text-sm font-semibold text-slate-200 hover:text-white flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px] text-[#8270F5]">
              arrow_back
            </span>
            Back to Catalogue
          </Link>
          <span className="text-xs text-slate-400">
            {part.oem_number ? `OEM: ${part.oem_number}` : `ID: ${part.id}`}
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 grid md:grid-cols-2 gap-8 items-start">
        <div className="space-y-3">
          <div className="aspect-square rounded-xl overflow-hidden border border-slate-800 bg-[#062B66]">
            <PartImage
              src={toProxyMediaUrl(part.photos[0]?.url)}
              alt={part.title}
              className="w-full h-full object-cover"
            />
          </div>
          {part.photos.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {part.photos.slice(1, 5).map((ph) => (
                <div
                  key={ph.id}
                  className="aspect-square rounded-lg overflow-hidden border border-slate-800 bg-[#062B66]"
                >
                  <PartImage
                    src={toProxyMediaUrl(ph.url)}
                    alt={part.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            {part.category && (
              <div className="text-xs uppercase tracking-wider text-blue-400 font-semibold">
                {part.category.name_en}
              </div>
            )}
            <h1 className="text-2xl font-bold text-white">{part.title}</h1>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold text-white">{price}</span>
              {part.condition && (
                <span className="text-xs uppercase px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300">
                  {part.condition}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
            {part.description}
          </p>

          <div className="rounded-xl border border-slate-800 bg-[#062B66] p-4 space-y-2 text-xs">
            <div className="font-semibold text-slate-200 uppercase tracking-wide">
              Specifications
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">OEM Number</span>
              <span>{part.oem_number ?? "N/A"}</span>
            </div>
            <div className="flex justify-between text-slate-300">
              <span className="text-slate-400">Condition</span>
              <span>{part.condition ?? "N/A"}</span>
            </div>
          </div>

          {part.fits.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-[#062B66] p-4 space-y-2 text-xs">
              <div className="font-semibold text-slate-200 uppercase tracking-wide">
                Vehicle Fitment
              </div>
              <ul className="space-y-1 text-slate-300">
                {part.fits.map((f, idx) => (
                  <li key={`${f.make_id}-${f.model_id}-${idx}`}>
                    {f.make_name} {f.model_name} ({f.year_from}–
                    {f.year_to ?? "present"})
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Link
            href="/"
            className="inline-flex items-center justify-center w-full py-3 rounded-xl bg-[#8270F5] hover:bg-blue-600 text-white text-sm font-semibold"
          >
            Buy on Storefront
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function PartPage(props: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#022457] text-slate-300 flex items-center justify-center text-xs uppercase tracking-wider">
          Loading part details...
        </div>
      }
    >
      <PartLoader params={props.params} />
    </Suspense>
  );
}
