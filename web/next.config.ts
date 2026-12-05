import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // keep the old site's URLs: /day-pass/, /booking/?type=…
  trailingSlash: true,
  poweredByHeader: false,
  outputFileTracingRoot: __dirname,
  async redirects() {
    return [
      { source: "/conference-day-pass/", destination: "/conference-rooms/", permanent: true },
      { source: "/remote-desk/", destination: "/flexi-desk/", permanent: true },
    ];
  },
};

export default nextConfig;
