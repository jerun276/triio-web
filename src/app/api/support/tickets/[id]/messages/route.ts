import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/api-proxy";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await request.text();
  return proxyAuthenticated(
    request,
    `/support/tickets/${encodeURIComponent(id)}/messages`,
    { method: "POST", body }
  );
}
