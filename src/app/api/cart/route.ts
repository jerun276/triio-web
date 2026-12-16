
import { NextRequest, NextResponse } from "next/server";
import { backendFetch, toProxyMediaUrl } from "@/lib/backend";
import { TOKEN_COOKIE } from "../auth/login/route";

interface BackendCartResponse {
  items: Array<{
    listing_id: string;
    added_at: string;
    available: boolean;
    listing: {
      id: string;
      title: string;
      price_cents: number | null;
      currency: string;
      condition: string | null;
      cover_photo_url: string | null;
    } | null;
  }>;
  total_cents: number;
  currency: string;
}

function normalizeCart(data: BackendCartResponse) {
  return {
    items: data.items.map((item) => ({
      ...item,
      listing: item.listing
        ? {
          ...item.listing,
          cover_photo_url: toProxyMediaUrl(item.listing.cover_photo_url),
        }
        : null,
    })),
    total_cents: data.total_cents,
    currency: data.currency,
  };
}

export async function GET(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const res = await backendFetch("/cart", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: data.message || "Failed to load cart" },
        { status: res.status }
      );
    }
    return NextResponse.json(normalizeCart(data));
  } catch {
    return NextResponse.json(
      { error: "Unable to reach cart service." },
      { status: 502 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    const { listingId } = (await request.json()) as { listingId?: string };
    if (!listingId) {
      return NextResponse.json(
        { error: "listingId is required" },
        { status: 400 }
      );
    }

    const res = await backendFetch(
      `/cart/items/${encodeURIComponent(listingId)}`,
      {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: data.message || "Failed to add item to cart" },
        { status: res.status }
      );
    }
    return NextResponse.json(normalizeCart(data));
  } catch {
    return NextResponse.json(
      { error: "Unable to reach cart service." },
      { status: 502 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  if (!token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const listingId = request.nextUrl.searchParams.get("listingId")?.trim();
  if (!listingId) {
    return NextResponse.json(
      { error: "listingId is required" },
      { status: 400 }
    );
  }

  try {
    const res = await backendFetch(
      `/cart/items/${encodeURIComponent(listingId)}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return NextResponse.json(
        { error: data.message || "Failed to remove item from cart" },
        { status: res.status }
      );
    }
    return NextResponse.json(normalizeCart(data));
  } catch {
    return NextResponse.json(
      { error: "Unable to reach cart service." },
      { status: 502 }
    );
  }
}
