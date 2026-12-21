import { NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://thriio.com").replace(
  /\/+$/,
  ""
);

const STATIC_ROUTES = [
  "",
  "/browse",
  "/search",
  "/categories",
  "/vehicle-parts",
  "/become-a-seller",
  "/about",
  "/contact",
  "/faq",
  "/download-app",
  "/privacy",
  "/terms",
  "/cookie-preferences",
];

function buildFallbackXml(): string {
  const urls = STATIC_ROUTES.map(
    (path) => `  <url><loc>${SITE_URL}${path}</loc><changefreq>weekly</changefreq></url>`
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

export async function GET() {
  try {
    const res = await backendFetch("/public/sitemap.xml");
    if (res.ok) {
      const backendXml = await res.text();
      const staticEntries = STATIC_ROUTES.map(
        (path) =>
          `  <url><loc>${SITE_URL}${path}</loc><changefreq>weekly</changefreq></url>`
      ).join("\n");
      const merged = backendXml.includes("</urlset>")
        ? backendXml.replace("</urlset>", `${staticEntries}\n</urlset>`)
        : backendXml;
      return new NextResponse(merged, {
        status: 200,
        headers: {
          "Content-Type": "application/xml; charset=utf-8",
          "Cache-Control": "public, max-age=300",
        },
      });
    }
  } catch {
    // Fallback to static sitemap when backend is offline
  }

  return new NextResponse(buildFallbackXml(), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
