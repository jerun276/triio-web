import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import type { Part } from "@/data/parts";
import {
  backendFetch,
  mapBackendCardToPart,
  toProxyMediaUrl,
  type BackendCategory,
  type BackendListingCard,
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

async function fetchExtras(excludeId: string): Promise<{
  categories: BackendCategory[];
  relatedParts: Part[];
}> {
  try {
    const [catsRes, relRes] = await Promise.all([
      backendFetch("/catalogue/categories"),
      backendFetch("/search/listings?page=1&page_size=6"),
    ]);
    const catsData: { items: BackendCategory[] } = catsRes.ok
      ? await catsRes.json()
      : { items: [] };
    const relData: { items: BackendListingCard[] } = relRes.ok
      ? await relRes.json()
      : { items: [] };
    return {
      categories: Array.isArray(catsData.items) ? catsData.items : [],
      relatedParts: Array.isArray(relData.items)
        ? relData.items
            .filter((item) => item.id !== excludeId)
            .slice(0, 3)
            .map(mapBackendCardToPart)
        : [],
    };
  } catch {
    return { categories: [], relatedParts: [] };
  }
}

export async function generateMetadata(props: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await props.params;
  const part = await fetchPublicPart(id);
  if (!part) return { title: "Part Not Found | Thriio Parts" };

  return {
    title: `${part.title} | Thriio Parts`,
    description: part.description.slice(0, 160),
    ...(part.canonical_url
      ? { alternates: { canonical: part.canonical_url } }
      : {}),
  };
}

async function PartLoader(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const [part, extras] = await Promise.all([
    fetchPublicPart(id),
    fetchExtras(id),
  ]);
  if (!part) notFound();

  return (
    <>
      {part.json_ld && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(part.json_ld) }}
        />
      )}
      <ProductDetailClient
        part={{
          id: part.id,
          title: part.title,
          description: part.description,
          price_cents: part.price_cents,
          currency: part.currency,
          condition: part.condition,
          oem_number: part.oem_number,
          category: part.category,
          fits: part.fits,
          photos: part.photos.map((ph) => toProxyMediaUrl(ph.url)),
        }}
        categories={extras.categories}
        relatedParts={extras.relatedParts}
      />
    </>
  );
}

export default function PartPage(props: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080D24] text-slate-300 flex items-center justify-center text-xs uppercase tracking-wider">
          Loading part details...
        </div>
      }
    >
      <PartLoader params={props.params} />
    </Suspense>
  );
}
