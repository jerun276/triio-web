import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/api-proxy";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return proxyAuthenticated(
    request,
    `/orders/${encodeURIComponent(id)}/confirm-delivery`,
    { method: "POST" }
  );
}
