import { Suspense } from "react";
import { BrowseCatalogClient } from "@/components/BrowseCatalogClient";
import type { Part } from "@/data/parts";
import {
  backendFetch,
  mapBackendCardToPart,
  type BackendCategory,
  type BackendListingCard,
  type BackendMake,
} from "@/lib/backend";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    category_id?: string;
    make?: string;
    make_id?: string;
    model?: string;
    model_id?: string;
    year?: string;
  }>;
}

async function loadSearchData(params: {
  q?: string;
  category?: string;
  category_id?: string;
  make?: string;
  make_id?: string;
  model?: string;
  model_id?: string;
  year?: string;
}): Promise<{
  parts: Part[];
  total: number;
  makes: BackendMake[];
  categories: BackendCategory[];
  backendConnected: boolean;
}> {
  const q = params.q?.trim() || "";
  const categoryId = params.category_id?.trim() || params.category?.trim() || "";
  const makeId = params.make_id?.trim() || params.make?.trim() || "";
  const modelId = params.model_id?.trim() || params.model?.trim() || "";
  const year = params.year?.trim() || "";

  const sp = new URLSearchParams();
  sp.set("page", "1");
  sp.set("page_size", "12");
  if (q) sp.set("q", q);
  if (categoryId) sp.set("category_id", categoryId);
  if (makeId) sp.set("make_id", makeId);
  if (modelId) sp.set("model_id", modelId);
  if (year) sp.set("year", year);

  try {
    const [searchRes, makesRes, catsRes] = await Promise.all([
      backendFetch(`/search/listings?${sp.toString()}`),
      backendFetch("/catalogue/makes"),
      backendFetch("/catalogue/categories"),
    ]);

    if (!searchRes.ok) {
      return {
        parts: [],
        total: 0,
        makes: [],
        categories: [],
        backendConnected: false,
      };
    }

    const searchData: { items: BackendListingCard[]; total: number } =
      await searchRes.json();
    const makesData: { items: BackendMake[] } = makesRes.ok
      ? await makesRes.json()
      : { items: [] };
    const catsData: { items: BackendCategory[] } = catsRes.ok
      ? await catsRes.json()
      : { items: [] };

    return {
      parts: searchData.items.map(mapBackendCardToPart),
      total: searchData.total ?? searchData.items.length,
      makes: makesData.items,
      categories: catsData.items,
      backendConnected: true,
    };
  } catch {
    return {
      parts: [],
      total: 0,
      makes: [],
      categories: [],
      backendConnected: false,
    };
  }
}

async function SearchLoader({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const { parts, total, makes, categories, backendConnected } =
    await loadSearchData(params);

  return (
    <BrowseCatalogClient
      variant="search"
      initialQuery={params.q?.trim() || ""}
      initialCategoryId={params.category_id?.trim() || params.category?.trim() || ""}
      initialMakeId={params.make_id?.trim() || params.make?.trim() || ""}
      initialModelId={params.model_id?.trim() || params.model?.trim() || ""}
      initialYear={params.year?.trim() || ""}
      initialParts={parts}
      initialTotal={total}
      makes={makes}
      categories={categories}
      backendConnected={backendConnected}
    />
  );
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080D24] text-slate-300 flex items-center justify-center text-xs uppercase tracking-wider">
          Searching automotive parts...
        </div>
      }
    >
      <SearchLoader searchParams={searchParams} />
    </Suspense>
  );
}
