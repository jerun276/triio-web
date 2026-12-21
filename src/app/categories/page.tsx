import { Suspense } from "react";
import { CategoriesClient } from "@/components/CategoriesClient";
import type { Part } from "@/data/parts";
import {
  backendFetch,
  mapBackendCardToPart,
  type BackendCategory,
  type BackendListingCard,
} from "@/lib/backend";

async function loadCategoriesData(): Promise<{
  categories: BackendCategory[];
  initialParts: Part[];
  backendConnected: boolean;
}> {
  try {
    const [catsRes, partsRes] = await Promise.all([
      backendFetch("/catalogue/categories"),
      backendFetch("/search/listings?page=1&page_size=5"),
    ]);
    if (!catsRes.ok) {
      return { categories: [], initialParts: [], backendConnected: false };
    }
    const catsData: { items: BackendCategory[] } = await catsRes.json();
    const partsData: { items: BackendListingCard[] } = partsRes.ok
      ? await partsRes.json()
      : { items: [] };
    return {
      categories: Array.isArray(catsData.items) ? catsData.items : [],
      initialParts: Array.isArray(partsData.items)
        ? partsData.items.map(mapBackendCardToPart)
        : [],
      backendConnected: true,
    };
  } catch {
    return { categories: [], initialParts: [], backendConnected: false };
  }
}

async function CategoriesLoader() {
  const { categories, initialParts, backendConnected } =
    await loadCategoriesData();
  return (
    <CategoriesClient
      categories={categories}
      initialParts={initialParts}
      backendConnected={backendConnected}
    />
  );
}

export default function CategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080D24] text-slate-300 flex items-center justify-center text-xs uppercase tracking-wider">
          Loading categories...
        </div>
      }
    >
      <CategoriesLoader />
    </Suspense>
  );
}
