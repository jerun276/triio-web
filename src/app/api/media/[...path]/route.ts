import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend";

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const safePath = path.map((seg) => encodeURIComponent(seg)).join("/");

  try {
    const res = await backendFetch(`/${safePath}`);
    if (!res.ok) {
      return new NextResponse(null, { status: res.status });
    }
    const contentType = res.headers.get("content-type") || "image/jpeg";
    const buffer = await res.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
