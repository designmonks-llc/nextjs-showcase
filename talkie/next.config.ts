import type { NextConfig } from "next";

/*
 * A static site: `next build` prerenders every route into out/, which Cloudflare Workers serves as static
 * assets (wrangler.jsonc). Anything that needs a server at request time won't build; see ../CLAUDE.md.
 */
// The lab (one site that shows every project, see ../CLAUDE.md) builds this project again under
// /projects/<folder>/ and sets LAB_BASE_PATH for that build. Unset, the site builds at / for its own Worker.
const basePath = process.env.LAB_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // Next adds basePath to <Link>, the router and its own files, but not to <img src>, next/image or CSS
  // url("/..."): write those with asset("/file.png") from src/lib/asset.ts
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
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
