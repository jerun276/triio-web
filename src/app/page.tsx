import { Suspense } from "react";
import { HomeClient } from "@/components/HomeClient";
import type { Part } from "@/data/parts";
import {
  backendFetch,
  mapBackendCardToPart,
  type BackendCategory,
  type BackendListingCard,
  type BackendMake,
} from "@/lib/backend";

async function loadHomeData(): Promise<{
  categories: BackendCategory[];
  makes: BackendMake[];
  featuredParts: Part[];
}> {
  try {
    const [catsRes, makesRes, featuredRes, partsRes] = await Promise.all([
      backendFetch("/catalogue/categories"),
      backendFetch("/catalogue/makes"),
      backendFetch("/public/featured"),
      backendFetch("/search/listings?page=1&page_size=8"),
    ]);
    const catsData: { items: BackendCategory[] } = catsRes.ok
      ? await catsRes.json()
      : { items: [] };
    const makesData: { items: BackendMake[] } = makesRes.ok
      ? await makesRes.json()
      : { items: [] };
    const featuredData: { items?: BackendListingCard[] } = featuredRes.ok
      ? await featuredRes.json()
      : {};
    const partsData: { items: BackendListingCard[] } = partsRes.ok
      ? await partsRes.json()
      : { items: [] };

    const featuredItems =
      Array.isArray(featuredData.items) && featuredData.items.length > 0
        ? featuredData.items
        : Array.isArray(partsData.items)
          ? partsData.items
          : [];

    return {
      categories: Array.isArray(catsData.items) ? catsData.items : [],
      makes: Array.isArray(makesData.items) ? makesData.items : [],
      featuredParts: featuredItems.slice(0, 8).map(mapBackendCardToPart),
    };
  } catch {
    return { categories: [], makes: [], featuredParts: [] };
  }
}

async function HomeLoader() {
  const { categories, makes, featuredParts } = await loadHomeData();
  return (
    <HomeClient
      categories={categories}
      makes={makes}
      featuredParts={featuredParts}
    />
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080D24] text-slate-300 flex items-center justify-center text-xs uppercase tracking-wider">
          Loading Thriio Marketplace...
        </div>
      }
    >
      <HomeLoader />
    </Suspense>
  );
}
