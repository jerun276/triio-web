import { NextResponse } from "next/server";
import {
  backendFetch,
  mapBackendPartPageToPart,
  type BackendPartPage,
} from "@/lib/backend";

export async function GET(
  _request: Request,
  context: { params: Promise<{ sku: string }> }
) {
  const { sku: id } = await context.params;

  try {
    const res = await backendFetch(`/public/parts/${encodeURIComponent(id)}`);
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      return NextResponse.json(
        { error: errBody.message || "Part not found", id },
        { status: res.status }
      );
    }

    const data: BackendPartPage = await res.json();
    return NextResponse.json({ part: mapBackendPartPageToPart(data) });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach backend API.", id },
      { status: 502 }
    );
  }
}
