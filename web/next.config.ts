import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* the walk frames carry a version in their URL (journey `v`), so browsers and the CDN may keep them for good */
  async headers() {
    return [{ source: "/journey/cottage01/:size/:file", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
