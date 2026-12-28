import type { Part } from "@/data/parts";

export function getBackendApiUrl(): string {
  return (process.env.BACKEND_API_URL || "http://localhost:3000/api/v1").replace(
    /\/+$/,
    ""
  );
}

export function getBackendOrigin(): string {
  const apiUrl = getBackendApiUrl();
  return apiUrl.replace(/\/api\/v1$/, "");
}

export function toProxyMediaUrl(backendPath: string | null | undefined): string {
  if (!backendPath) return "/globe.svg";
  if (backendPath.startsWith("http://") || backendPath.startsWith("https://")) {
    return backendPath;
  }
  const stripped = backendPath.replace(/^\/api\/v1\/?/, "");
  return `/api/media/${stripped}`;
}

export interface BackendListingCard {
  id: string;
  title: string;
  price_cents: number | null;
  currency: string;
  condition: "new" | "used" | "refurbished" | null;
  oem_number: string | null;
  category_id: string | null;
  cover_photo_url: string | null;
  published_at: string | null;
}

export interface BackendPartFit {
  make_id: string;
  make_name: string;
  model_id: string;
  model_name: string;
  year_from: number;
  year_to: number | null;
}

export interface BackendPartPage {
  id: string;
  title: string;
  description: string;
  price_cents: number | null;
  currency: string;
  condition: "new" | "used" | "refurbished" | null;
  oem_number: string | null;
  category: {
    id: string;
    slug: string;
    name_en: string;
    name_fr: string;
  } | null;
  fits: BackendPartFit[];
  photos: Array<{ id: string; url: string; position: number }>;
  published_at: string | null;
  updated_at: string;
}

export interface BackendMake {
  id: string;
  name: string;
  active: boolean;
}

export interface BackendModel {
  id: string;
  make_id: string;
  name: string;
  year_from: number;
  year_to: number | null;
  active: boolean;
}

export interface BackendCategory {
  id: string;
  slug: string;
  name_en: string;
  name_fr: string;
  parent_id: string | null;
  active: boolean;
}

export function mapBackendCardToPart(item: BackendListingCard): Part {
  const price = item.price_cents !== null ? item.price_cents / 100 : 0;
  return {
    id: item.id,
    sku: item.oem_number || item.id.slice(0, 8).toUpperCase(),
    oemRef: item.oem_number || "N/A",
    brand: item.condition ? item.condition.toUpperCase() : "OEM",
    name: item.title,
    category: item.category_id || "",
    categoryId: item.category_id || undefined,
    system: "Chassis",
    price,
    currency: item.currency || "EUR",
    condition: item.condition || undefined,
    inStock: true,
    dispatchTime: "24h dispatch",
    image: toProxyMediaUrl(item.cover_photo_url),
    compatibleMakes: [],
    specs: {
      Condition: item.condition ?? "N/A",
      Currency: item.currency || "EUR",
      ...(item.oem_number ? { "OEM Number": item.oem_number } : {}),
    },
    description: "",
  };
}

export function mapBackendPartPageToPart(p: BackendPartPage): Part {
  const price = p.price_cents !== null ? p.price_cents / 100 : 0;
  const firstPhoto = p.photos?.[0]?.url ?? null;
  const fitSummary = p.fits.map((f) =>
    `${f.make_name} ${f.model_name} (${f.year_from}${f.year_to ? `-${f.year_to}` : "+"})`
  );

  return {
    id: p.id,
    sku: p.oem_number || p.id.slice(0, 8).toUpperCase(),
    oemRef: p.oem_number || "N/A",
    brand: p.condition ? p.condition.toUpperCase() : "OEM",
    name: p.title,
    category: p.category?.name_en || p.category?.slug || "",
    categoryId: p.category?.id,
    system: "Chassis",
    price,
    currency: p.currency || "EUR",
    condition: p.condition || undefined,
    inStock: true,
    dispatchTime: "24h dispatch",
    image: toProxyMediaUrl(firstPhoto),
    compatibleMakes: p.fits.map((f) => f.make_name.toLowerCase()),
    fits: p.fits,
    specs: {
      Condition: p.condition ?? "N/A",
      ...(p.oem_number ? { "OEM Number": p.oem_number } : {}),
      ...(p.category ? { Category: p.category.name_en } : {}),
      ...(fitSummary.length > 0 ? { Fitment: fitSummary.slice(0, 3).join(", ") } : {}),
    },
    description: p.description || "Verified marketplace part listing.",
  };
}

export async function backendFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const url = `${getBackendApiUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  try {
    return await fetch(url, {
      ...init,
      cache: "no-store",
    });
  } catch {
    const { handleMockBackendFetch } = await import("./mock-backend");
    return handleMockBackendFetch(path, init);
  }
}
