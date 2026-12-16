import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/api-proxy";

export async function GET(request: NextRequest) {
  return proxyAuthenticated(request, "/requests");
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  return proxyAuthenticated(request, "/requests", { method: "POST", body });
}
