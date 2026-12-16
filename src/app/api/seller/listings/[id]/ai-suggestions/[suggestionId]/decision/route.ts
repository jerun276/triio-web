import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/api-proxy";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string; suggestionId: string }> }
) {
  const { id, suggestionId } = await context.params;
  const body = await request.text();
  return proxyAuthenticated(
    request,
    `/seller/listings/${encodeURIComponent(id)}/ai-suggestions/${encodeURIComponent(suggestionId)}/decision`,
    { method: "POST", body }
  );
}
