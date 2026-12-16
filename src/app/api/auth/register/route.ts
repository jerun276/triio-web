import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend";
import { TOKEN_COOKIE } from "../login/route";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const res = await backendFetch("/auth/register/buyer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: data.message || "Registration failed" },
        { status: res.status }
      );
    }

    const response = NextResponse.json({ user: data.user }, { status: 201 });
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
