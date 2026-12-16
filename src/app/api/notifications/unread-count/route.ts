import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/api-proxy";

export async function GET(request: NextRequest) {
  return proxyAuthenticated(request, "/notifications/unread-count");
}
