import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/api-proxy";

export async function POST(request: NextRequest) {
  return proxyAuthenticated(request, "/notifications/read-all", {
    method: "POST",
  });
}
