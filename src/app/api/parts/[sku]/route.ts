import { NextResponse } from "next/server";
import { OEM_PARTS } from "@/data/parts";

export async function GET(
  _request: Request,
  context: { params: Promise<{ sku: string }> }
) {
  const { sku } = await context.params;
  const part = OEM_PARTS.find(
    (p) =>
      p.sku.toLowerCase() === sku.toLowerCase() ||
      p.oemRef.toLowerCase() === sku.toLowerCase()
  );

  if (!part) {
    return NextResponse.json(
      { error: "Part not found", sku },
      { status: 404 }
    );
  }

  return NextResponse.json({ part });
}
