import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend";

export async function GET() {
  try {
    const res = await backendFetch("/public/sitemap.xml");
    if (!res.ok) {
      return new NextResponse("Sitemap unavailable", { status: res.status });
    }
    const xml = await res.text();
    return new NextResponse(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch {
    return new NextResponse("Unable to reach sitemap service", { status: 502 });
  }
}
