import type { NextConfig } from "next";

/*
 * A static site: `next build` prerenders every route into out/, which Cloudflare Workers serves as static
 * assets (wrangler.jsonc). Anything that needs a server at request time won't build; see ../CLAUDE.md.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // next/image's optimizer needs a server; images ship as they are, so size them before adding them
  images: { unoptimized: true },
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
