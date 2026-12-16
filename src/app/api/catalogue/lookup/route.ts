import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const sp = new URLSearchParams();
  const plate = searchParams.get("plate")?.trim();
  const vin = searchParams.get("vin")?.trim();
  if (plate) sp.set("plate", plate);
  if (vin) sp.set("vin", vin);

  try {
    const res = await backendFetch(`/catalogue/lookup?${sp.toString()}`);
    const data = await res.json().catch(() => ({}));
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ found: false }, { status: 502 });
  }
}
