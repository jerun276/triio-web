import { Suspense } from "react";
import { VehiclePartsClient } from "@/components/VehiclePartsClient";
import type { Part } from "@/data/parts";
import {
  backendFetch,
  mapBackendCardToPart,
  type BackendCategory,
  type BackendListingCard,
  type BackendMake,
} from "@/lib/backend";

async function loadVehiclePartsData(): Promise<{
  makes: BackendMake[];
  categories: BackendCategory[];
  parts: Part[];
  total: number;
  backendConnected: boolean;
}> {
  try {
    const [makesRes, catsRes, partsRes] = await Promise.all([
      backendFetch("/catalogue/makes"),
      backendFetch("/catalogue/categories"),
      backendFetch("/search/listings?page=1&page_size=12"),
    ]);
    if (!partsRes.ok) {
      return {
        makes: [],
        categories: [],
        parts: [],
        total: 0,
        backendConnected: false,
      };
    }
    const makesData: { items: BackendMake[] } = makesRes.ok
      ? await makesRes.json()
      : { items: [] };
    const catsData: { items: BackendCategory[] } = catsRes.ok
      ? await catsRes.json()
      : { items: [] };
    const partsData: { items: BackendListingCard[]; total: number } =
      await partsRes.json();

    return {
      makes: Array.isArray(makesData.items) ? makesData.items : [],
      categories: Array.isArray(catsData.items) ? catsData.items : [],
      parts: Array.isArray(partsData.items)
        ? partsData.items.map(mapBackendCardToPart)
        : [],
      total: partsData.total ?? partsData.items.length,
      backendConnected: true,
    };
  } catch {
    return {
      makes: [],
      categories: [],
      parts: [],
      total: 0,
      backendConnected: false,
    };
  }
}

async function VehiclePartsLoader() {
  const { makes, categories, parts, total, backendConnected } =
    await loadVehiclePartsData();
  return (
    <VehiclePartsClient
      makes={makes}
      categories={categories}
      initialParts={parts}
      initialTotal={total}
      backendConnected={backendConnected}
    />
  );
}

export default function VehiclePartsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080D24] text-slate-300 flex items-center justify-center text-xs uppercase tracking-wider">
          Loading vehicle fitment catalog...
        </div>
      }
    >
      <VehiclePartsLoader />
    </Suspense>
  );
}
