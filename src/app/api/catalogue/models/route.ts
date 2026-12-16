import { NextRequest, NextResponse } from "next/server";
import { backendFetch, type BackendModel } from "@/lib/backend";

export async function GET(request: NextRequest) {
  const makeId = request.nextUrl.searchParams.get("makeId")?.trim();
  if (!makeId) {
    return NextResponse.json({ models: [] });
  }

  try {
    const res = await backendFetch(
      `/catalogue/makes/${encodeURIComponent(makeId)}/models`
    );
    if (!res.ok) {
      return NextResponse.json({ models: [] }, { status: res.status });
    }
    const data: { items: BackendModel[] } = await res.json();
    return NextResponse.json({ models: data.items });
  } catch {
    return NextResponse.json({ models: [] }, { status: 502 });
  }
}
