import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/api-proxy";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return proxyAuthenticated(
    request,
    `/seller/listings/${encodeURIComponent(id)}/ai-suggestions`
  );
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return proxyAuthenticated(
    request,
    `/seller/listings/${encodeURIComponent(id)}/ai-suggestions`,
    { method: "POST" }
  );
}
