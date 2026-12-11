import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/settings", "/support/", "/traders/new", "/api/"] },
    sitemap: "https://www.tapropfirm.com/sitemap.xml",
    host: "https://www.tapropfirm.com",
  };
}
