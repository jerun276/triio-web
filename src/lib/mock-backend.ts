import { OEM_PARTS } from "@/data/parts";
import type {
  BackendCategory,
  BackendListingCard,
  BackendMake,
  BackendModel,
  BackendPartPage,
} from "./backend";

const MOCK_MAKES: BackendMake[] = [
  { id: "bmw", name: "BMW Group", active: true },
  { id: "peugeot", name: "Peugeot", active: true },
  { id: "renault", name: "Renault", active: true },
  { id: "mercedes", name: "Mercedes-Benz", active: true },
  { id: "volkswagen", name: "Volkswagen", active: true },
  { id: "audi", name: "Audi", active: true },
  { id: "citroen", name: "Citroën", active: true },
  { id: "toyota", name: "Toyota", active: true },
];

const MOCK_MODELS: BackendModel[] = [
  { id: "g26", make_id: "bmw", name: "4 Series Gran Coupé (G26)", year_from: 2021, year_to: null, active: true },
  { id: "g20", make_id: "bmw", name: "3 Series Saloon (G20)", year_from: 2019, year_to: null, active: true },
  { id: "308-p51", make_id: "peugeot", name: "308 III (P51)", year_from: 2021, year_to: null, active: true },
  { id: "508-pse", make_id: "peugeot", name: "508 PSE", year_from: 2020, year_to: null, active: true },
  { id: "clio-5", make_id: "renault", name: "Clio V", year_from: 2019, year_to: null, active: true },
  { id: "w206", make_id: "mercedes", name: "C-Class (W206)", year_from: 2021, year_to: null, active: true },
  { id: "golf-8", make_id: "volkswagen", name: "Golf VIII", year_from: 2020, year_to: null, active: true },
  { id: "a4-b9", make_id: "audi", name: "A4 (B9)", year_from: 2016, year_to: 2024, active: true },
  { id: "c4-iii", make_id: "citroen", name: "C4 III", year_from: 2020, year_to: null, active: true },
  { id: "corolla-e210", make_id: "toyota", name: "Corolla (E210)", year_from: 2019, year_to: null, active: true },
];

const MOCK_CATEGORIES: BackendCategory[] = [
  { id: "braking", slug: "braking", name_en: "Braking", name_fr: "Freinage", parent_id: null, active: true },
  { id: "engine-timing", slug: "engine-timing", name_en: "Engine & Timing", name_fr: "Moteur & Distribution", parent_id: null, active: true },
  { id: "suspension", slug: "suspension", name_en: "Suspension", name_fr: "Suspension", parent_id: null, active: true },
  { id: "filtration", slug: "filtration", name_en: "Filtration", name_fr: "Filtration", parent_id: null, active: true },
  { id: "lighting", slug: "lighting", name_en: "Lighting", name_fr: "Éclairage", parent_id: null, active: true },
  { id: "electrical", slug: "electrical", name_en: "Electrical", name_fr: "Électricité", parent_id: null, active: true },
];

interface MockStore {
  userEmail: string;
  cartListingIds: string[];
  wishlistIds: string[];
  orders: Array<{
    id: string;
    status: string;
    items: Array<{ listing_id: string; title: string; price_cents: number }>;
    subtotal_cents: number;
    discount_cents: number;
    discount_code: string | null;
    total_cents: number;
    currency: string;
    shipping_address: {
      name: string;
      line1: string;
      line2: string | null;
      city: string;
      postal_code: string;
      country: string;
      phone: string | null;
    };
    tracking_number: string | null;
    cancel_reason: string | null;
    created_at: string;
    paid_at: string | null;
    shipped_at: string | null;
    delivered_at: string | null;
    cancelled_at: string | null;
  }>;
  disputes: Array<{
    id: string;
    order_id: string;
    reason: string;
    description: string;
    status: string;
    messages: Array<{ id: string; author: string; text: string; created_at: string }>;
    created_at: string;
  }>;
  requests: Array<{
    id: string;
    title: string;
    description: string;
    oem_number: string | null;
    status: string;
    expires_at: string;
    offers: Array<{
      id: string;
      price_cents: number;
      currency: string;
      condition: string;
      note: string;
      status: string;
    }>;
  }>;
  tickets: Array<{
    id: string;
    topic: string;
    subject: string;
    status: string;
    messages: Array<{ id: string; author: string; text: string; created_at: string }>;
    updated_at: string;
  }>;
  notifications: Array<{
    id: string;
    kind: string;
    title: string;
    body: string;
    read_at: string | null;
    created_at: string;
  }>;
  sellerListings: Array<{
    id: string;
    title: string;
    description: string;
    category_id: string | null;
    price_cents: number | null;
    currency: string;
    condition: "new" | "used" | "refurbished" | null;
    oem_number: string | null;
    fitment_model_ids: string[];
    photos: Array<{ id: string; url: string; position: number }>;
    status: string;
    updated_at: string;
  }>;
  sellerPayouts: Array<{
    id: string;
    order_id: string;
    gross_cents: number;
    commission_cents: number;
    net_cents: number;
    currency: string;
    status: string;
    eligible_at: string;
    paid_at: string | null;
  }>;
}

function createInitialStore(): MockStore {
  const now = Date.now();
  const iso = (offsetHours: number) =>
    new Date(now + offsetHours * 3600 * 1000).toISOString();

  return {
    userEmail: "demo@thriio-parts.fr",
    cartListingIds: ["1", "4"],
    wishlistIds: ["1", "3"],
    orders: [
      {
        id: "ORD-2026-8841",
        status: "shipped",
        items: [
          { listing_id: "1", title: OEM_PARTS[0].name, price_cents: 18900 },
          { listing_id: "2", title: OEM_PARTS[1].name, price_cents: 7850 },
        ],
        subtotal_cents: 26750,
        discount_cents: 2675,
        discount_code: "TRIIO10",
        total_cents: 24075,
        currency: "EUR",
        shipping_address: {
          name: "Jerun Demo",
          line1: "42 Avenue des Champs-Élysées",
          line2: null,
          city: "Paris",
          postal_code: "75008",
          country: "FR",
          phone: "+33 6 12 34 56 78",
        },
        tracking_number: "DHL-EU-99482716",
        cancel_reason: null,
        created_at: iso(-48),
        paid_at: iso(-47),
        shipped_at: iso(-20),
        delivered_at: null,
        cancelled_at: null,
      },
      {
        id: "ORD-2026-8792",
        status: "delivered",
        items: [
          { listing_id: "3", title: OEM_PARTS[2].name, price_cents: 16400 },
        ],
        subtotal_cents: 16400,
        discount_cents: 0,
        discount_code: null,
        total_cents: 16400,
        currency: "EUR",
        shipping_address: {
          name: "Jerun Demo",
          line1: "42 Avenue des Champs-Élysées",
          line2: null,
          city: "Paris",
          postal_code: "75008",
          country: "FR",
          phone: "+33 6 12 34 56 78",
        },
        tracking_number: "DHL-EU-88310422",
        cancel_reason: null,
        created_at: iso(-168),
        paid_at: iso(-167),
        shipped_at: iso(-140),
        delivered_at: iso(-96),
        cancelled_at: null,
      },
      {
        id: "ORD-2026-8904",
        status: "paid",
        items: [
          { listing_id: "5", title: OEM_PARTS[4].name, price_cents: 14200 },
        ],
        subtotal_cents: 14200,
        discount_cents: 0,
        discount_code: null,
        total_cents: 14200,
        currency: "EUR",
        shipping_address: {
          name: "Marcus D.",
          line1: "18 Rue de la République",
          line2: null,
          city: "Lyon",
          postal_code: "69002",
          country: "FR",
          phone: "+33 6 98 76 54 32",
        },
        tracking_number: null,
        cancel_reason: null,
        created_at: iso(-6),
        paid_at: iso(-5),
        shipped_at: null,
        delivered_at: null,
        cancelled_at: null,
      },
    ],
    disputes: [
      {
        id: "DSP-401",
        order_id: "ORD-2026-8792",
        reason: "packaging_damage",
        description: "Outer cardboard corner was dented during transit, battery terminal intact.",
        status: "open",
        messages: [
          {
            id: "dm-1",
            author: "buyer",
            text: "Outer box arrived slightly compressed, requesting inspection confirmation.",
            created_at: iso(-30),
          },
          {
            id: "dm-2",
            author: "support",
            text: "Thanks for reporting — we have logged carrier feedback and confirmed your 3-year OEM warranty remains active.",
            created_at: iso(-24),
          },
        ],
        created_at: iso(-30),
      },
    ],
    requests: [
      {
        id: "REQ-301",
        title: "BMW G26 Rear M-Sport Caliper Carrier (Left)",
        description: "Looking for genuine OEM rear left caliper carrier for 2023 BMW 420d Gran Coupé.",
        oem_number: "34206891722",
        status: "open",
        expires_at: iso(120),
        offers: [
          {
            id: "OFF-901",
            price_cents: 12900,
            currency: "EUR",
            condition: "refurbished",
            note: "OEM pressure-tested unit, ships same day from Munich.",
            status: "pending",
          },
          {
            id: "OFF-902",
            price_cents: 17500,
            currency: "EUR",
            condition: "new",
            note: "Brand new sealed BMW Group box with mounting bolts.",
            status: "pending",
          },
        ],
      },
    ],
    tickets: [
      {
        id: "TKT-104",
        topic: "compatibility",
        subject: "Confirming 380mm rotor fitment for BMW G26 420d",
        status: "open",
        messages: [
          {
            id: "tm-1",
            author: "buyer",
            text: "Can you verify if BR-99824-FR fits 19-inch M-Sport wheels on G26?",
            created_at: iso(-12),
          },
          {
            id: "tm-2",
            author: "support",
            text: "Confirmed! 19-inch M-Sport wheels clear the 380mm Brembo GT rotor with factory calipers.",
            created_at: iso(-10),
          },
        ],
        updated_at: iso(-10),
      },
    ],
    notifications: [
      {
        id: "NOT-1",
        kind: "order_shipped",
        title: "Order ORD-2026-8841 Dispatched",
        body: "Your Brembo GT brake discs and Valeo pads are on the way via DHL Express (DHL-EU-99482716).",
        read_at: null,
        created_at: iso(-20),
      },
      {
        id: "NOT-2",
        kind: "offer_received",
        title: "2 New Seller Offers on Your Part Request",
        body: "Verified European workshops submitted quotes starting at €129.00 for OEM 34206891722.",
        read_at: null,
        created_at: iso(-8),
      },
      {
        id: "NOT-3",
        kind: "order_delivered",
        title: "Order ORD-2026-8792 Delivered",
        body: "Your Varta Silver AGM 80Ah battery was delivered in Paris.",
        read_at: iso(-72),
        created_at: iso(-96),
      },
    ],
    sellerListings: OEM_PARTS.map((p, idx) => ({
      id: p.id,
      title: p.name,
      description: p.description,
      category_id: p.category,
      price_cents: Math.round(p.price * 100),
      currency: p.currency || "EUR",
      condition: idx % 3 === 1 ? "refurbished" : "new",
      oem_number: p.oemRef,
      fitment_model_ids: ["g26", "g20"],
      photos: [{ id: `ph-${p.id}`, url: p.image, position: 0 }],
      status: "published",
      updated_at: iso(-idx * 6),
    })),
    sellerPayouts: [
      {
        id: "PAY-701",
        order_id: "ORD-2026-8792",
        gross_cents: 16400,
        commission_cents: 1640,
        net_cents: 14760,
        currency: "EUR",
        status: "paid",
        eligible_at: iso(-72),
        paid_at: iso(-48),
      },
      {
        id: "PAY-702",
        order_id: "ORD-2026-8841",
        gross_cents: 24075,
        commission_cents: 2408,
        net_cents: 21667,
        currency: "EUR",
        status: "pending",
        eligible_at: iso(48),
        paid_at: null,
      },
    ],
  };
}

const globalForMock = globalThis as unknown as { __triioMockStore?: MockStore };

function getStore(): MockStore {
  if (!globalForMock.__triioMockStore) {
    globalForMock.__triioMockStore = createInitialStore();
  }
  return globalForMock.__triioMockStore;
}

function jsonRes(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", "X-Mock-Backend": "1" },
  });
}

function listingToCard(l: MockStore["sellerListings"][number]): BackendListingCard {
  return {
    id: l.id,
    title: l.title,
    price_cents: l.price_cents,
    currency: l.currency,
    condition: l.condition,
    oem_number: l.oem_number,
    category_id: l.category_id,
    cover_photo_url: l.photos[0]?.url ?? null,
    published_at: l.updated_at,
  };
}

function listingToPartPage(l: MockStore["sellerListings"][number]): BackendPartPage {
  const cat = MOCK_CATEGORIES.find((c) => c.id === l.category_id) ?? null;
  const fits = l.fitment_model_ids
    .map((mid) => {
      const m = MOCK_MODELS.find((x) => x.id === mid);
      const mk = m ? MOCK_MAKES.find((x) => x.id === m.make_id) : null;
      if (!m || !mk) return null;
      return {
        make_id: mk.id,
        make_name: mk.name,
        model_id: m.id,
        model_name: m.name,
        year_from: m.year_from,
        year_to: m.year_to,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return {
    id: l.id,
    title: l.title,
    description: l.description,
    price_cents: l.price_cents,
    currency: l.currency,
    condition: l.condition,
    oem_number: l.oem_number,
    category: cat
      ? { id: cat.id, slug: cat.slug, name_en: cat.name_en, name_fr: cat.name_fr }
      : null,
    fits,
    photos: l.photos,
    published_at: l.updated_at,
    updated_at: l.updated_at,
  };
}

function parseJsonBody(body: BodyInit | null | undefined): Record<string, unknown> {
  if (!body || typeof body !== "string") return {};
  try {
    return JSON.parse(body) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export async function handleMockBackendFetch(
  rawPath: string,
  init: RequestInit = {}
): Promise<Response> {
  const store = getStore();
  const method = (init.method || "GET").toUpperCase();
  const url = new URL(rawPath.startsWith("/") ? rawPath : `/${rawPath}`, "http://mock.local");
  const pathname = url.pathname;
  const body = parseJsonBody(init.body);

  // AUTH
  if (pathname === "/auth/login" || pathname === "/auth/register") {
    const email = String(body.email || store.userEmail || "demo@thriio-parts.fr");
    store.userEmail = email;
    return jsonRes({
      user: { id: "user-demo-1", email, role: "seller", sellerId: "seller-demo-1" },
      accessToken: "mock-dev-token",
    });
  }
  if (pathname === "/auth/me") {
    return jsonRes({
      id: "user-demo-1",
      email: store.userEmail,
      role: "seller",
      sellerId: "seller-demo-1",
    });
  }

  // CATALOGUE & SEARCH
  if (pathname === "/catalogue/makes") {
    return jsonRes({ items: MOCK_MAKES });
  }
  if (pathname === "/catalogue/models") {
    const makeId = url.searchParams.get("make_id");
    const items = makeId
      ? MOCK_MODELS.filter((m) => m.make_id === makeId)
      : MOCK_MODELS;
    return jsonRes({ items });
  }
  if (pathname === "/catalogue/categories") {
    return jsonRes({ items: MOCK_CATEGORIES });
  }
  if (pathname === "/catalogue/lookup") {
    return jsonRes({
      found: true,
      make_id: "bmw",
      make_name: "BMW Group",
      model_id: "g26",
      model_name: "4 Series Gran Coupé (G26)",
      year: 2024,
    });
  }
  if (pathname === "/search/listings") {
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    const catId = (url.searchParams.get("category_id") || "").trim().toLowerCase();
    const makeId = (url.searchParams.get("make_id") || "").trim().toLowerCase();
    const published = store.sellerListings.filter((l) => l.status === "published");
    const filtered = published.filter((l) => {
      if (catId && (l.category_id || "").toLowerCase() !== catId) return false;
      if (makeId) {
        const oemMatch = OEM_PARTS.find((p) => p.id === l.id);
        if (oemMatch && !oemMatch.compatibleMakes.includes(makeId)) return false;
      }
      if (q) {
        const hay = `${l.title} ${l.oem_number ?? ""} ${l.category_id ?? ""} ${l.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return jsonRes({
      items: filtered.map(listingToCard),
      total: filtered.length,
    });
  }

  // PART DETAIL & REVIEWS
  const partMatch = pathname.match(/^\/(?:public\/)?(?:parts|listings)\/([^/]+)$/);
  if (partMatch && method === "GET") {
    const idOrSku = decodeURIComponent(partMatch[1]).toLowerCase();
    const found = store.sellerListings.find(
      (l) =>
        l.id.toLowerCase() === idOrSku ||
        (l.oem_number || "").toLowerCase() === idOrSku ||
        OEM_PARTS.some((p) => p.id === l.id && p.sku.toLowerCase() === idOrSku)
    );
    if (!found) return jsonRes({ message: "Part not found" }, 404);
    return jsonRes(listingToPartPage(found));
  }

  const revMatch = pathname.match(/^\/listings\/([^/]+)\/reviews$/);
  if (revMatch && method === "GET") {
    return jsonRes({
      average_rating: 4.9,
      count: 2,
      items: [
        {
          id: "rev-1",
          rating: 5,
          comment: "Exact OEM fitment on my BMW 420d G26. Delivered in 24h.",
          created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
        },
        {
          id: "rev-2",
          rating: 5,
          comment: "Factory-sealed packaging and zero vibration under heavy braking.",
          created_at: new Date(Date.now() - 86400000 * 9).toISOString(),
        },
      ],
    });
  }

  // CART
  if (pathname === "/cart" && method === "GET") {
    const items = store.cartListingIds.map((id) => {
      const l = store.sellerListings.find((x) => x.id === id) ?? null;
      return {
        listing_id: id,
        added_at: new Date().toISOString(),
        available: Boolean(l && l.status === "published"),
        listing: l
          ? {
              id: l.id,
              title: l.title,
              price_cents: l.price_cents,
              currency: l.currency,
              condition: l.condition,
              cover_photo_url: l.photos[0]?.url ?? null,
            }
          : null,
      };
    });
    const total_cents = items.reduce((s, i) => s + (i.listing?.price_cents ?? 0), 0);
    return jsonRes({ items, total_cents, currency: "EUR" });
  }
  if (pathname === "/cart/items" && method === "POST") {
    const listingId = String(body.listing_id || "");
    if (listingId && !store.cartListingIds.includes(listingId)) {
      store.cartListingIds.push(listingId);
    }
    return jsonRes({ ok: true }, 201);
  }
  const cartDelMatch = pathname.match(/^\/cart\/items\/([^/]+)$/);
  if (cartDelMatch && method === "DELETE") {
    const lid = decodeURIComponent(cartDelMatch[1]);
    store.cartListingIds = store.cartListingIds.filter((id) => id !== lid);
    return new Response(null, { status: 204 });
  }

  // WISHLIST
  if (pathname === "/wishlist" && method === "GET") {
    return jsonRes({ items: store.wishlistIds.map((listing_id) => ({ listing_id })) });
  }
  const wishMatch = pathname.match(/^\/wishlist\/([^/]+)$/);
  if (wishMatch) {
    const lid = decodeURIComponent(wishMatch[1]);
    if (method === "POST" && !store.wishlistIds.includes(lid)) {
      store.wishlistIds.push(lid);
      return jsonRes({ listing_id: lid }, 201);
    }
    if (method === "DELETE") {
      store.wishlistIds = store.wishlistIds.filter((id) => id !== lid);
      return new Response(null, { status: 204 });
    }
  }

  // PROMOTIONS & CHECKOUT
  if (pathname === "/promotions/quote" && method === "POST") {
    const code = String(body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal_cents || 0);
    if (code === "TRIIO10") {
      const discount = Math.round(subtotal * 0.1);
      return jsonRes({ valid: true, discount_cents: discount, total_cents: subtotal - discount });
    }
    if (code === "WELCOME10") {
      const discount = Math.min(1000, subtotal);
      return jsonRes({ valid: true, discount_cents: discount, total_cents: subtotal - discount });
    }
    return jsonRes({ valid: false, reason: "Try code TRIIO10 (10% off) or WELCOME10 (€10 off)" });
  }
  if (pathname === "/checkout" && method === "POST") {
    const items = store.cartListingIds
      .map((id) => store.sellerListings.find((x) => x.id === id))
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .map((l) => ({ listing_id: l.id, title: l.title, price_cents: l.price_cents ?? 0 }));
    const subtotal = items.reduce((s, i) => s + i.price_cents, 0);
    const code = body.discount_code ? String(body.discount_code).toUpperCase() : null;
    const discount = code === "TRIIO10" ? Math.round(subtotal * 0.1) : code === "WELCOME10" ? Math.min(1000, subtotal) : 0;
    const addr = (body.shipping_address as Record<string, unknown>) || {};
    const newOrder = {
      id: `ORD-2026-${Math.floor(9000 + Math.random() * 900)}`,
      status: "paid",
      items,
      subtotal_cents: subtotal,
      discount_cents: discount,
      discount_code: code,
      total_cents: subtotal - discount,
      currency: "EUR",
      shipping_address: {
        name: String(addr.name || "Demo Buyer"),
        line1: String(addr.line1 || "42 Avenue des Champs-Élysées"),
        line2: null,
        city: String(addr.city || "Paris"),
        postal_code: String(addr.postal_code || "75008"),
        country: String(addr.country || "FR"),
        phone: addr.phone ? String(addr.phone) : null,
      },
      tracking_number: null,
      cancel_reason: null,
      created_at: new Date().toISOString(),
      paid_at: new Date().toISOString(),
      shipped_at: null,
      delivered_at: null,
      cancelled_at: null,
    };
    store.orders.unshift(newOrder);
    store.cartListingIds = [];
    store.notifications.unshift({
      id: `NOT-${Date.now()}`,
      kind: "order_placed",
      title: `Order ${newOrder.id} Confirmed`,
      body: `Your order for ${items.length} OEM part(s) is confirmed and queued for 24h dispatch.`,
      read_at: null,
      created_at: new Date().toISOString(),
    });
    return jsonRes({ order: newOrder }, 201);
  }

  // BUYER ORDERS
  if (pathname === "/orders" && method === "GET") {
    return jsonRes({ items: store.orders });
  }
  const orderTrackMatch = pathname.match(/^\/orders\/([^/]+)\/tracking$/);
  if (orderTrackMatch && method === "GET") {
    const oid = decodeURIComponent(orderTrackMatch[1]);
    const ord = store.orders.find((o) => o.id === oid);
    return jsonRes({
      id: `SHP-${oid}`,
      order_id: oid,
      carrier: "DHL Express Europe",
      tracking_number: ord?.tracking_number || "DHL-EU-99482716",
      status: ord?.status === "delivered" ? "delivered" : "in_transit",
      events: [
        { type: "label_created", occurred_at: new Date(Date.now() - 86400000 * 2).toISOString(), description: "Electronic shipping info received — Munich OEM Hub" },
        { type: "picked_up", occurred_at: new Date(Date.now() - 86400000).toISOString(), description: "Departed facility — Frankfurt Sorting Center" },
        { type: "in_transit", occurred_at: new Date(Date.now() - 3600000 * 4).toISOString(), description: "Arrived at local delivery depot — Paris Roissy" },
      ],
    });
  }
  const orderActionMatch = pathname.match(/^\/orders\/([^/]+)\/(cancel|confirm-delivery|pay|review)$/);
  if (orderActionMatch && method === "POST") {
    const oid = decodeURIComponent(orderActionMatch[1]);
    const action = orderActionMatch[2];
    const ord = store.orders.find((o) => o.id === oid);
    if (!ord) return jsonRes({ message: "Order not found" }, 404);
    if (action === "cancel") {
      ord.status = "cancelled";
      ord.cancel_reason = String(body.reason || "Cancelled by buyer");
      ord.cancelled_at = new Date().toISOString();
    } else if (action === "confirm-delivery") {
      ord.status = "delivered";
      ord.delivered_at = new Date().toISOString();
    } else if (action === "pay") {
      ord.status = "paid";
      ord.paid_at = new Date().toISOString();
      return jsonRes({ order: ord, payment_url: "/orders" });
    }
    return jsonRes({ order: ord, ok: true });
  }

  // NOTIFICATIONS
  if (pathname === "/notifications" && method === "GET") {
    return jsonRes({ items: store.notifications });
  }
  const notifReadMatch = pathname.match(/^\/notifications\/([^/]+)\/read$/);
  if (notifReadMatch && method === "POST") {
    const nid = decodeURIComponent(notifReadMatch[1]);
    const n = store.notifications.find((x) => x.id === nid);
    if (n) n.read_at = new Date().toISOString();
    return jsonRes({ ok: true });
  }

  // PART REQUESTS
  if (pathname === "/requests" && method === "GET") {
    return jsonRes({ items: store.requests });
  }
  if (pathname === "/requests" && method === "POST") {
    const created = {
      id: `REQ-${Math.floor(400 + Math.random() * 500)}`,
      title: String(body.title || "OEM Part Request"),
      description: String(body.description || ""),
      oem_number: body.oem_number ? String(body.oem_number) : null,
      status: "open",
      expires_at: new Date(Date.now() + 86400000 * 7).toISOString(),
      offers: [],
    };
    store.requests.unshift(created);
    return jsonRes(created, 201);
  }
  const reqIdMatch = pathname.match(/^\/requests\/([^/]+)$/);
  if (reqIdMatch && method === "GET") {
    const found = store.requests.find((r) => r.id === decodeURIComponent(reqIdMatch[1]));
    return found ? jsonRes(found) : jsonRes({ message: "Not found" }, 404);
  }
  const offerAcceptMatch = pathname.match(/^\/requests\/([^/]+)\/offers\/([^/]+)\/accept$/);
  if (offerAcceptMatch && method === "POST") {
    const req = store.requests.find((r) => r.id === decodeURIComponent(offerAcceptMatch[1]));
    if (req) {
      req.status = "accepted";
      req.offers.forEach((o) => {
        o.status = o.id === decodeURIComponent(offerAcceptMatch[2]) ? "accepted" : "declined";
      });
    }
    return jsonRes({ ok: true });
  }

  // DISPUTES
  if (pathname === "/disputes" && method === "GET") {
    return jsonRes({ items: store.disputes });
  }
  if (pathname === "/disputes" && method === "POST") {
    const created = {
      id: `DSP-${Math.floor(500 + Math.random() * 400)}`,
      order_id: String(body.order_id || ""),
      reason: String(body.reason || "other"),
      description: String(body.description || ""),
      status: "open",
      messages: [
        {
          id: `dm-${Date.now()}`,
          author: "buyer",
          text: String(body.description || "Dispute opened."),
          created_at: new Date().toISOString(),
        },
      ],
      created_at: new Date().toISOString(),
    };
    store.disputes.unshift(created);
    return jsonRes(created, 201);
  }
  const dispMsgMatch = pathname.match(/^\/disputes\/([^/]+)\/messages$/);
  if (dispMsgMatch && method === "POST") {
    const d = store.disputes.find((x) => x.id === decodeURIComponent(dispMsgMatch[1]));
    if (d) {
      d.messages.push({
        id: `dm-${Date.now()}`,
        author: "buyer",
        text: String(body.text || ""),
        created_at: new Date().toISOString(),
      });
    }
    return jsonRes({ ok: true }, 201);
  }

  // SUPPORT TICKETS
  if (pathname === "/support/tickets" && method === "GET") {
    return jsonRes({ items: store.tickets });
  }
  if (pathname === "/support/tickets" && method === "POST") {
    const now = new Date().toISOString();
    const created = {
      id: `TKT-${Math.floor(200 + Math.random() * 700)}`,
      topic: String(body.topic || "order"),
      subject: String(body.subject || "Support Request"),
      status: "open",
      messages: [
        { id: `tm-${Date.now()}`, author: "buyer", text: String(body.text || ""), created_at: now },
      ],
      updated_at: now,
    };
    store.tickets.unshift(created);
    return jsonRes(created, 201);
  }
  const tktMsgMatch = pathname.match(/^\/support\/tickets\/([^/]+)\/messages$/);
  if (tktMsgMatch && method === "POST") {
    const t = store.tickets.find((x) => x.id === decodeURIComponent(tktMsgMatch[1]));
    if (t) {
      t.messages.push({
        id: `tm-${Date.now()}`,
        author: "buyer",
        text: String(body.text || ""),
        created_at: new Date().toISOString(),
      });
      t.updated_at = new Date().toISOString();
    }
    return jsonRes({ ok: true }, 201);
  }
  const tktCloseMatch = pathname.match(/^\/support\/tickets\/([^/]+)\/close$/);
  if (tktCloseMatch && method === "POST") {
    const t = store.tickets.find((x) => x.id === decodeURIComponent(tktCloseMatch[1]));
    if (t) t.status = "closed";
    return jsonRes({ ok: true });
  }

  // SELLER PORTAL
  if (pathname === "/seller/listings" && method === "GET") {
    return jsonRes({ items: store.sellerListings });
  }
  if (pathname === "/seller/listings" && method === "POST") {
    const created = {
      id: `LST-${Math.floor(1000 + Math.random() * 9000)}`,
      title: String(body.title || "New OEM Part Listing"),
      description: "",
      category_id: "braking",
      price_cents: 9900,
      currency: "EUR",
      condition: "new" as const,
      oem_number: null,
      fitment_model_ids: [],
      photos: [],
      status: "draft",
      updated_at: new Date().toISOString(),
    };
    store.sellerListings.unshift(created);
    return jsonRes(created, 201);
  }
  const sellerListingMatch = pathname.match(/^\/seller\/listings\/([^/]+)$/);
  if (sellerListingMatch && method === "PATCH") {
    const l = store.sellerListings.find((x) => x.id === decodeURIComponent(sellerListingMatch[1]));
    if (!l) return jsonRes({ message: "Listing not found" }, 404);
    if (body.title !== undefined) l.title = String(body.title);
    if (body.description !== undefined) l.description = String(body.description);
    if (body.category_id !== undefined) l.category_id = body.category_id ? String(body.category_id) : null;
    if (body.price_cents !== undefined) l.price_cents = Number(body.price_cents);
    if (body.condition !== undefined) l.condition = body.condition as "new" | "used" | "refurbished";
    if (body.oem_number !== undefined) l.oem_number = body.oem_number ? String(body.oem_number) : null;
    if (Array.isArray(body.fitment_model_ids)) l.fitment_model_ids = body.fitment_model_ids.map(String);
    l.updated_at = new Date().toISOString();
    return jsonRes(l);
  }
  const sellerStateMatch = pathname.match(/^\/seller\/listings\/([^/]+)\/(publish|unpublish|archive)$/);
  if (sellerStateMatch && method === "POST") {
    const l = store.sellerListings.find((x) => x.id === decodeURIComponent(sellerStateMatch[1]));
    if (!l) return jsonRes({ message: "Listing not found" }, 404);
    const act = sellerStateMatch[2];
    l.status = act === "publish" ? "published" : act === "unpublish" ? "draft" : "archived";
    l.updated_at = new Date().toISOString();
    return jsonRes(l);
  }
  const aiSugMatch = pathname.match(/^\/seller\/listings\/([^/]+)\/ai-suggestions$/);
  if (aiSugMatch && method === "GET") {
    return jsonRes({
      items: [
        { id: "ai-1", field: "oem_number", value: "34116860017", confidence: 0.96, decision: "pending" },
        { id: "ai-2", field: "category", value: "Braking", confidence: 0.94, decision: "pending" },
      ],
    });
  }
  if (pathname === "/seller/orders" && method === "GET") {
    return jsonRes({ items: store.orders });
  }
  const shipMatch = pathname.match(/^\/seller\/orders\/([^/]+)\/ship$/);
  if (shipMatch && method === "POST") {
    const oid = decodeURIComponent(shipMatch[1]);
    const ord = store.orders.find((o) => o.id === oid);
    const tracking = `DHL-EU-${Math.floor(10000000 + Math.random() * 89999999)}`;
    if (ord) {
      ord.status = "shipped";
      ord.tracking_number = tracking;
      ord.shipped_at = new Date().toISOString();
    }
    return jsonRes({ tracking_number: tracking, label_url: "#mock-dhl-label" });
  }
  if (pathname === "/seller/payouts" && method === "GET") {
    return jsonRes({ items: store.sellerPayouts });
  }

  // NEWSLETTER
  if (pathname === "/newsletter" && method === "POST") {
    return jsonRes({ subscribed: true }, 201);
  }

  return jsonRes({ message: `Mock route not implemented: ${method} ${pathname}` }, 404);
}
