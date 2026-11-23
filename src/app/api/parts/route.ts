import { NextRequest, NextResponse } from "next/server";
import { OEM_PARTS } from "@/data/parts";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q")?.trim().toLowerCase() ?? "";
  const category = searchParams.get("category")?.trim().toLowerCase() ?? "";
  const system = searchParams.get("system")?.trim().toLowerCase() ?? "";
  const make = searchParams.get("make")?.trim().toLowerCase() ?? "";

  const filtered = OEM_PARTS.filter((part) => {
    if (category && part.category.toLowerCase() !== category) return false;
    if (
      system &&
      system !== "all systems" &&
      part.system.toLowerCase() !== system
    ) {
      return false;
    }
    if (make && !part.compatibleMakes.includes(make)) return false;
    if (q) {
      const haystack = [part.name, part.brand, part.sku, part.oemRef, part.category]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json({
    parts: filtered,
    total: filtered.length,
  });
}
