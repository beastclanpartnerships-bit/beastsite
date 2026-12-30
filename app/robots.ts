import type { MetadataRoute } from "next";

const SITE = "https://beastclan.id";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/wireframe"] }],
    sitemap: `${SITE}/sitemap.xml`
  };
}
