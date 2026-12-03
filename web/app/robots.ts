import type { MetadataRoute } from "next";
import { SITE } from "@/lib/workspaces";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin/", "/booking/"] },
    sitemap: `${SITE}/sitemap.xml`,
  };
}
