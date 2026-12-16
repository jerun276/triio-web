import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/api-proxy";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ listingId: string }> }
) {
  const { listingId } = await context.params;
  return proxyAuthenticated(request, `/wishlist/${encodeURIComponent(listingId)}`, {
    method: "PUT",
  });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ listingId: string }> }
) {
  const { listingId } = await context.params;
  return proxyAuthenticated(request, `/wishlist/${encodeURIComponent(listingId)}`, {
    method: "DELETE",
  });
}
