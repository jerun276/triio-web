import type { MetadataRoute } from "next";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://thriio.com").replace(
  /\/+$/,
  ""
);

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/",
          "/browse",
          "/search",
          "/categories",
          "/vehicle-parts",
          "/parts/",
          "/garages/",
          "/become-a-seller",
          "/about",
          "/contact",
          "/faq",
          "/download-app",
          "/privacy",
          "/terms",
        ],
        disallow: ["/api/", "/account", "/orders", "/seller"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
