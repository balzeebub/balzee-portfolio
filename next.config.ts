import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    // The client portal must never be indexed (see src/app/portal/layout.tsx).
    const noindex = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
    return [
      { source: "/portal", headers: noindex },
      { source: "/portal/:path*", headers: noindex },
      { source: "/api/portal/:path*", headers: noindex },
    ];
  },
};

export default nextConfig;
