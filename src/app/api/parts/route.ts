import { NextRequest, NextResponse } from "next/server";
import {
  backendFetch,
  mapBackendCardToPart,
  type BackendListingCard,
} from "@/lib/backend";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const sp = new URLSearchParams();

  const q = searchParams.get("q")?.trim();
  const categoryId =
    searchParams.get("category_id")?.trim() ||
    searchParams.get("category")?.trim();
  const makeId =
    searchParams.get("make_id")?.trim() || searchParams.get("make")?.trim();
  const modelId = searchParams.get("model_id")?.trim();
  const year = searchParams.get("year")?.trim();
  const condition = searchParams.get("condition")?.trim();
  const sort = searchParams.get("sort")?.trim();
  const page = searchParams.get("page")?.trim();
  const pageSize = searchParams.get("page_size")?.trim();

  if (q) sp.set("q", q);
  if (categoryId) sp.set("category_id", categoryId);
  if (makeId) sp.set("make_id", makeId);
  if (modelId) sp.set("model_id", modelId);
  if (year) sp.set("year", year);
  if (condition) sp.set("condition", condition);
  if (sort) sp.set("sort", sort);
  if (page) sp.set("page", page);
  if (pageSize) sp.set("page_size", pageSize);

  try {
    const res = await backendFetch(`/search/listings?${sp.toString()}`);
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      return NextResponse.json(
        {
          parts: [],
          total: 0,
          error: errBody.message || `Backend error (${res.status})`,
        },
        { status: res.status }
      );
    }

    const data: {
      items: BackendListingCard[];
      total: number;
      page: number;
      page_size: number;
    } = await res.json();

    return NextResponse.json({
      parts: data.items.map(mapBackendCardToPart),
      total: data.total,
      page: data.page,
      page_size: data.page_size,
    });
  } catch {
    return NextResponse.json(
      {
        parts: [],
        total: 0,
        error: "Unable to reach backend API at BACKEND_API_URL.",
      },
      { status: 502 }
    );
  }
}
