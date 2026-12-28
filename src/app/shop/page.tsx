import { Suspense } from "react";
import { AutoPartsStorefront } from "@/components/AutoPartsStorefront";
import type { Part } from "@/data/parts";
import {
  backendFetch,
  mapBackendCardToPart,
  type BackendCategory,
  type BackendListingCard,
  type BackendMake,
} from "@/lib/backend";

async function loadInitialStorefrontData(): Promise<{
  parts: Part[];
  makes: BackendMake[];
  categories: BackendCategory[];
  backendConnected: boolean;
}> {
  try {
    const [searchRes, makesRes, catsRes] = await Promise.all([
      backendFetch("/search/listings?page=1&page_size=20"),
      backendFetch("/catalogue/makes"),
      backendFetch("/catalogue/categories"),
    ]);

    if (!searchRes.ok) {
      return { parts: [], makes: [], categories: [], backendConnected: false };
    }

    const searchData: { items: BackendListingCard[] } = await searchRes.json();
    const makesData: { items: BackendMake[] } = makesRes.ok
      ? await makesRes.json()
      : { items: [] };
    const catsData: { items: BackendCategory[] } = catsRes.ok
      ? await catsRes.json()
      : { items: [] };

    return {
      parts: searchData.items.map(mapBackendCardToPart),
      makes: makesData.items,
      categories: catsData.items,
      backendConnected: true,
    };
  } catch {
    return { parts: [], makes: [], categories: [], backendConnected: false };
  }
}

async function StorefrontLoader() {
  const { parts, makes, categories, backendConnected } =
    await loadInitialStorefrontData();

  return (
    <AutoPartsStorefront
      initialParts={parts}
      initialMakes={makes}
      initialCategories={categories}
      backendConnected={backendConnected}
    />
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#022457] text-slate-300 flex items-center justify-center font-label-caps text-xs uppercase tracking-wider">
          Loading Thriio Parts marketplace...
        </div>
      }
    >
      <StorefrontLoader />
    </Suspense>
  );
}
