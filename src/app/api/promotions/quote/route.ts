import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/api-proxy";

export async function POST(request: NextRequest) {
  const body = await request.text();
  return proxyAuthenticated(request, "/promotions/discount-codes/quote", {
    method: "POST",
    body,
  });
}
