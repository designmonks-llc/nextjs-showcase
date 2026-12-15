// Prefixes a path in public/ with the site's base path, so it also loads when the lab serves the site
// under /projects/<folder>/. Use it for <img src>, next/image and inline styles; <Link> needs nothing.
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
