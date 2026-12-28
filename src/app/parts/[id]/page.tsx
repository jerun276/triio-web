import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PartImage } from "@/components/PartImage";
import { SubpageHeader } from "@/components/SubpageHeader";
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
    <div className="min-h-screen bg-[#F8FAFC] text-[#022457]">
      {part.json_ld && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(part.json_ld) }}
        />
      )}

      <SubpageHeader
        active="parts"
        rightLabel={part.oem_number ? `OEM: ${part.oem_number}` : `ID: ${part.id}`}
      />

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 font-label-caps text-xs uppercase tracking-wider text-slate-600 hover:text-[#11B7A3] transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            Back to Catalogue
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div className="space-y-3">
            <div className="aspect-square rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm flex items-center justify-center p-6">
              <PartImage
                src={toProxyMediaUrl(part.photos[0]?.url)}
                alt={part.title}
                className="max-w-full max-h-full object-contain"
              />
            </div>
            {part.photos.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {part.photos.slice(1, 5).map((ph) => (
                  <div
                    key={ph.id}
                    className="aspect-square rounded-lg overflow-hidden border border-slate-200 bg-white flex items-center justify-center p-2"
                  >
                    <PartImage
                      src={toProxyMediaUrl(ph.url)}
                      alt={part.title}
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-sm space-y-5">
            <div className="space-y-2">
              {part.category && (
                <div className="inline-flex items-center px-2.5 py-1 rounded bg-[#F0EDFF] border border-[#8270F5]/30 text-[#6954D9] font-label-caps text-[11px] uppercase tracking-widest font-semibold">
                  {part.category.name_en}
                </div>
              )}
              <h1 className="font-headline-lg text-2xl sm:text-3xl font-bold text-[#022457] leading-tight">
                {part.title}
              </h1>
              <div className="flex items-center gap-3 pt-1">
                <span className="font-headline-lg text-3xl font-bold text-[#022457]">
                  {price}
                </span>
                {part.condition && (
                  <span className="font-label-caps text-[11px] uppercase px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-semibold">
                    {part.condition}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 font-label-caps text-[11px] text-[#11B7A3] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#11B7A3]" />
                In stock • 24h Express Dispatch
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {part.description}
            </p>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2 text-xs">
              <div className="font-label-caps font-semibold text-[#022457] uppercase tracking-wider">
                Specifications
              </div>
              <div className="flex justify-between text-slate-600">
                <span className="text-slate-500">OEM Number</span>
                <span className="font-label-caps font-semibold text-[#022457]">
                  {part.oem_number ?? "N/A"}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span className="text-slate-500">Condition</span>
                <span className="font-semibold capitalize text-[#022457]">
                  {part.condition ?? "N/A"}
                </span>
              </div>
            </div>

            {part.fits.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-2 text-xs">
                <div className="font-label-caps font-semibold text-[#022457] uppercase tracking-wider">
                  Vehicle Fitment
                </div>
                <ul className="space-y-1.5 text-slate-600">
                  {part.fits.map((f, idx) => (
                    <li
                      key={`${f.make_id}-${f.model_id}-${idx}`}
                      className="flex items-center gap-2"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#11B7A3] shrink-0" />
                      <span>
                        {f.make_name} {f.model_name} ({f.year_from}–
                        {f.year_to ?? "present"})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Link
              href="/shop"
              className="inline-flex items-center justify-center gap-2 w-full h-12 rounded-full bg-[#11B7A3] hover:bg-[#0E9F8E] text-white font-label-caps text-xs uppercase tracking-wider font-semibold shadow-sm transition-colors"
            >
              Buy on Storefront
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function PartPage(props: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] text-slate-500 flex items-center justify-center font-label-caps text-xs uppercase tracking-wider">
          Loading part details...
        </div>
      }
    >
      <PartLoader params={props.params} />
    </Suspense>
  );
}
