import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend";

export const TOKEN_COOKIE = "triio_buyer_token";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const res = await backendFetch("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: data.message || "Invalid credentials" },
        { status: res.status }
      );
    }

    const response = NextResponse.json({ user: data.user });
    if (data.accessToken) {
      response.cookies.set(TOKEN_COOKIE, data.accessToken, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60,
      });
    }
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to reach authentication service." },
      { status: 502 }
    );
  }
}
