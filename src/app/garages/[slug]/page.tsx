import { Suspense } from "react";
import { GarageStorefrontClient } from "@/components/GarageStorefrontClient";
import type { Part } from "@/data/parts";
import {
  backendFetch,
  mapBackendCardToPart,
  type BackendCategory,
  type BackendListingCard,
} from "@/lib/backend";

async function loadGarageData(): Promise<{
  parts: Part[];
  categories: BackendCategory[];
}> {
  try {
    const [partsRes, catsRes] = await Promise.all([
      backendFetch("/search/listings?page=1&page_size=12"),
      backendFetch("/catalogue/categories"),
    ]);
    const partsData: { items: BackendListingCard[] } = partsRes.ok
      ? await partsRes.json()
      : { items: [] };
    const catsData: { items: BackendCategory[] } = catsRes.ok
      ? await catsRes.json()
      : { items: [] };
    return {
      parts: Array.isArray(partsData.items)
        ? partsData.items.map(mapBackendCardToPart)
        : [],
      categories: Array.isArray(catsData.items) ? catsData.items : [],
    };
  } catch {
    return { parts: [], categories: [] };
  }
}

async function GarageLoader(props: { params: Promise<{ slug: string }> }) {
  const [{ slug }, { parts, categories }] = await Promise.all([
    props.params,
    loadGarageData(),
  ]);
  return (
    <GarageStorefrontClient
      slug={slug}
      parts={parts}
      categories={categories}
    />
  );
}

export default function GaragePage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080D24] text-slate-300 flex items-center justify-center text-xs uppercase tracking-wider">
          Loading garage storefront...
        </div>
      }
    >
      <GarageLoader params={props.params} />
    </Suspense>
  );
}
