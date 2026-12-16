import { NextRequest, NextResponse } from "next/server";
import { TOKEN_COOKIE } from "@/app/api/auth/login/route";
import { backendFetch } from "@/lib/backend";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { id } = await context.params;
  const contentType = request.headers.get("content-type") || "image/jpeg";
  const bytes = await request.arrayBuffer();

  try {
    const res = await backendFetch(
      `/seller/listings/${encodeURIComponent(id)}/photos`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": contentType,
        },
        body: bytes,
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: data.message || "Photo upload failed" },
        { status: res.status }
      );
    }
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json(
      { error: "Unable to upload photo." },
      { status: 502 }
    );
  }
}
