import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend";
import { TOKEN_COOKIE } from "../auth/login/route";

export async function POST(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const idempotencyKey =
      request.headers.get("idempotency-key") || randomUUID();

    const checkoutRes = await backendFetch("/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify(body),
    });

    const checkoutData = await checkoutRes.json().catch(() => ({}));
    if (!checkoutRes.ok) {
      return NextResponse.json(
        { error: checkoutData.message || "Checkout failed" },
        { status: checkoutRes.status }
      );
    }

    const orders: Array<{ id: string }> = checkoutData.orders ?? [];
    const payments = await Promise.all(
      orders.map(async (o) => {
        const payRes = await backendFetch(`/orders/${o.id}/pay`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
        return payRes.ok
          ? ((await payRes.json()) as { id?: string; checkout_url?: string })
          : null;
      })
    );
    const validPayments = payments.filter(Boolean);

    return NextResponse.json(
      { orders, payment: validPayments[0] ?? null, payments: validPayments },
      { status: checkoutRes.status }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to reach checkout service." },
      { status: 502 }
    );
  }
}
