import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const res = await backendFetch(`/listings/${encodeURIComponent(id)}/reviews`);
    const data = await res.json().catch(() => ({ average_rating: 0, count: 0, items: [] }));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ average_rating: 0, count: 0, items: [] }, { status: 502 });
  }
}
