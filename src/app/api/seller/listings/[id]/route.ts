import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/api-proxy";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return proxyAuthenticated(request, `/seller/listings/${encodeURIComponent(id)}`);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await request.text();
  return proxyAuthenticated(request, `/seller/listings/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body,
  });
}
