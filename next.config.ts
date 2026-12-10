import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // pg resolves `pg-cloudflare` through its "workerd" export condition when the
  // server bundle is built for Cloudflare Workers. File tracing only picks up
  // the "default" entry (dist/empty.js), so include the rest of the package.
  outputFileTracingIncludes: {
    "/*": [
      "node_modules/pg-cloudflare/dist/**",
      "node_modules/pg-cloudflare/esm/**",
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
