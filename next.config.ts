import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  trailingSlash: true,
  async headers() {
    // Client-side navigation can open Chat.LC from any entry page.
    return [{
      source: "/:path*",
      headers: [{ key: "Permissions-Policy", value: "camera=()" }],
    }];
  },
  serverExternalPackages: ["ws", "@vercel/functions"],
  outputFileTracingIncludes: {
    "/api/cate": ["./cate-context/**/*"],
  },
  outputFileTracingExcludes: {
    // The catalog is built from filenames. The audio is served separately as static assets.
    "/api/music": ["./public/music/**/*"],
  },
};

export default nextConfig;
