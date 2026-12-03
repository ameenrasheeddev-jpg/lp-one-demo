import type { MetadataRoute } from "next";
import { ORDER, SITE } from "@/lib/workspaces";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE}/`, changeFrequency: "monthly", priority: 1 },
    ...ORDER.map((slug) => ({ url: `${SITE}/${slug}/`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
