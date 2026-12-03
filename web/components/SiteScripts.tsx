"use client";

import { useEffect } from "react";
import { initSite } from "@/lib/site";

// Runs the site's interactions (header, hero video, reveals, scroll effects, enquiry form)
// once per page load. Links are plain <a> tags, so every route is a fresh load.
export default function SiteScripts() {
  useEffect(() => {
    const w = window as unknown as { __lpSite?: boolean };
    if (w.__lpSite) return; // React strict mode runs effects twice in development
    w.__lpSite = true;
    initSite();
  }, []);
  return null;
}
