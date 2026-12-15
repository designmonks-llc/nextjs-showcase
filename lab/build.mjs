// Builds the lab: one static site that holds every project under /projects/<folder>/, with a grid of them at /.
// Each project is built with its own tools, in its own folder, then its output is copied into lab/out/.
// See ../CLAUDE.md, "The lab".
//
//   node build.mjs              every project
//   node build.mjs talkie lode  only these (handy locally; the grid then lists only these)
//
// Writes lab/out/ (what Pages serves) and lab/.lab-build.json (what check.mjs tests).

import { parse } from "jsonc-parser";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(import.meta.dirname, "..");
const out = path.join(import.meta.dirname, "out");
const only = process.argv.slice(2);
const ci = Boolean(process.env.CI);

// Text files in which plain sites' root paths are rewritten
const TEXT = new Set([".html", ".htm", ".css", ".js", ".mjs", ".json", ".txt", ".svg", ".webmanifest", ".xml"]);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, "projects"), { recursive: true });
fs.mkdirSync(path.join(out, "thumbs"), { recursive: true });

const projects = [];
const redirects = [];
const headers = ["/*", "  X-Robots-Tag: noindex, nofollow", ""];

const folders = fs
  .readdirSync(repo, { withFileTypes: true })
  .filter((d) => d.isDirectory() && fs.existsSync(path.join(repo, d.name, "wrangler.jsonc")))
  .map((d) => d.name)
  .filter((name) => only.length === 0 || only.includes(name))
  .sort();

for (const slug of folders) {
  const started = Date.now();
  const project = buildProject(slug);
  projects.push(project);
  const took = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`${project.status.padEnd(8)} ${slug} (${took}s)${project.error ? `: ${project.error.split("\n")[0]}` : ""}`);
}

fs.writeFileSync(path.join(out, "index.html"), gridPage(projects));
fs.writeFileSync(path.join(out, "404.html"), notFoundPage());
fs.writeFileSync(path.join(out, "_headers"), headers.join("\n"));
fs.writeFileSync(path.join(out, "_redirects"), ["/projects  /  302", "/projects/  /  302", ...redirects, ""].join("\n"));
fs.writeFileSync(path.join(import.meta.dirname, ".lab-build.json"), JSON.stringify({ projects }, null, 2));

const failed = projects.filter((p) => p.status === "error");
console.log(`\n${projects.length} projects, ${failed.length} failed to build. Next: npm run check`);

function buildProject(slug) {
  const dir = path.join(repo, slug);
  const base = { slug, prefix: `/projects/${slug}/` };
  const labConfig = readJson(path.join(dir, "lab.json")) ?? {};
  // starter/ is the template new projects are copied from, not a project of its own
  if (labConfig.hidden || slug === "starter") return { ...base, status: "hidden" };

  if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
    return { ...base, status: "error", error: `The folder name "${slug}" must be lowercase letters, digits and dashes: it becomes the URL /projects/${slug}/.` };
  }

  const config = parse(fs.readFileSync(path.join(dir, "wrangler.jsonc"), "utf8"));

  // The lab only serves static files. A project hosted somewhere else gets a card that links there.
  if (labConfig.external) {
    if (!/^https:\/\//.test(labConfig.external)) {
      return { ...base, status: "error", error: `"external" in lab.json must be the project's https:// address.` };
    }
    return { ...base, status: "external", url: labConfig.external, card: card(slug, labConfig, {}) };
  }
  if (config.main) {
    return { ...base, status: "error", error: `wrangler.jsonc has a "main" script, but the lab only serves static files. Make the site static, or host it elsewhere and set "external" in lab.json to its address.` };
  }

  const pkg = readJson(path.join(dir, "package.json"));
  const script = pkg?.scripts?.["build:cf"];
  if (!script) return { ...base, status: "error", error: `${slug}/package.json has no "build:cf" script.` };

  const isNext = /\bnext build\b/.test(script);
  if (isNext) {
    const nextConfig = ["next.config.ts", "next.config.mjs", "next.config.js"].map((f) => path.join(dir, f)).find((f) => fs.existsSync(f));
    if (!nextConfig || !fs.readFileSync(nextConfig, "utf8").includes("LAB_BASE_PATH")) {
      return {
        ...base,
        status: "error",
        error: `${slug}/next.config.ts doesn't read LAB_BASE_PATH, so the site can't be built for /projects/${slug}/. Copy the basePath lines from starter/next.config.ts.`,
      };
    }
  }

  // Plain sites depend on wrangler alone and their build:cf only copies files, so they need no install
  const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  const needsInstall = deps.some((d) => d !== "wrangler");
  if (needsInstall && (ci || !fs.existsSync(path.join(dir, "node_modules")))) {
    const install = run("npm", ["ci", "--no-audit", "--no-fund"], dir);
    if (install.status !== 0) return { ...base, status: "error", error: `npm ci failed in ${slug}/:\n${tail(install)}` };
  }

  const warnings = [];
  const buildEnv = { LAB_BASE_PATH: `/projects/${slug}`, NEXT_TELEMETRY_DISABLED: "1" };
  let build = run("npm", ["run", "build:cf"], dir, buildEnv);
  // When a coding agent runs the build, Next.js stops once to recommend an upgrade, then lets a retry through
  if (build.status !== 0 && /SecurityFatalError|UpgradeNudgeError/.test(tail(build, 200))) {
    if (/SecurityFatalError/.test(tail(build, 200))) {
      warnings.push(`Next.js in ${slug}/ reports a known security vulnerability in its version. Upgrade Next.js in a separate change.`);
    }
    build = run("npm", ["run", "build:cf"], dir, buildEnv);
  }
  if (build.status !== 0) return { ...base, status: "error", error: `npm run build:cf failed in ${slug}/:\n${tail(build)}` };

  const built = path.join(dir, config.assets?.directory ?? "out");
  if (!fs.existsSync(built)) return { ...base, status: "error", error: `${slug}: build:cf finished but ${path.relative(repo, built)}/ doesn't exist.` };

  const target = path.join(out, "projects", slug);
  fs.cpSync(built, target, { recursive: true });

  const prefix = `/projects/${slug}`;
  // _redirects and _headers only work at the site root: move them there, prefixed
  const ownRedirects = path.join(target, "_redirects");
  let rootRedirect = null;
  if (fs.existsSync(ownRedirects)) {
    redirects.push(`# ${slug}`);
    for (const line of rulesOf(ownRedirects)) {
      const [from, to, ...rest] = line.split(/\s+/);
      if (from === "/") {
        rootRedirect = to;
        // the folder without its trailing slash goes to the same place
        redirects.push([prefix, prefixPath(to, prefix), ...rest].join("  "));
      }
      redirects.push([prefixPath(from, prefix), prefixPath(to, prefix), ...rest].join("  "));
    }
    fs.rmSync(ownRedirects);
  }
  const ownHeaders = path.join(target, "_headers");
  if (fs.existsSync(ownHeaders)) {
    headers.push(`# ${slug}`);
    for (const line of fs.readFileSync(ownHeaders, "utf8").split("\n")) {
      if (!line.trim() || line.trim().startsWith("#")) continue;
      headers.push(/^\s/.test(line) ? line : prefixPath(line.trim(), prefix));
    }
    headers.push("");
    fs.rmSync(ownHeaders);
  }

  // Next builds already carry the prefix (basePath). Plain sites get their root paths rewritten
  if (!isNext) rewriteRootPaths(target, prefix);

  const meta = pageMeta(target, rootRedirect);
  let thumbnail = null;
  if (labConfig.thumbnail) {
    const file = path.join(dir, labConfig.thumbnail);
    if (!fs.existsSync(file)) return { ...base, status: "error", error: `${slug}/lab.json names the thumbnail "${labConfig.thumbnail}", which doesn't exist.` };
    thumbnail = `/thumbs/${slug}${path.extname(file)}`;
    fs.copyFileSync(file, path.join(out, thumbnail));
  }

  return {
    ...base,
    status: "ok",
    kind: isNext ? "next" : "static",
    warnings,
    customThumbnail: Boolean(thumbnail),
    card: card(slug, labConfig, meta, thumbnail ?? `/thumbs/${slug}.jpg`),
  };
}

// Rewrites "/x..." to "/projects/<slug>/x..." in every text file, where x is a file or folder at the site's
// root. Matching only real top-level names keeps this away from strings that merely start with a slash.
function rewriteRootPaths(target, prefix) {
  const entries = fs.readdirSync(target).map(escapeRegExp);
  if (entries.length === 0) return;
  // a quote, bracket, space, comma or = before the slash; the name must end there (/, quote, ?, #, ...)
  const pathRe = new RegExp(`(["'\`(\\s,=])/(${entries.join("|")})(?=[/"'\`?#)\\s,]|$)`, "g");
  const homeRe = /\b(href|action)=(["'])\/\2/g;
  for (const file of walk(target)) {
    if (!TEXT.has(path.extname(file).toLowerCase())) continue;
    const text = fs.readFileSync(file, "utf8");
    let next = text.replace(pathRe, (_, before, name) => `${before}${prefix}/${name}`);
    if (/\.html?$/i.test(file)) next = next.replace(homeRe, (_, attr, q) => `${attr}=${q}${prefix}/${q}`);
    if (next !== text) fs.writeFileSync(file, next);
  }
}

// Title, description and image from the project's first page (or the page "/" redirects to)
function pageMeta(target, rootRedirect) {
  const candidates = [path.join(target, "index.html")];
  if (rootRedirect?.startsWith("/")) candidates.push(path.join(target, rootRedirect, "index.html"), path.join(target, rootRedirect));
  const file = candidates.find((f) => fs.existsSync(f) && fs.statSync(f).isFile());
  if (!file) return {};
  const html = fs.readFileSync(file, "utf8");
  const pick = (re) => decode(html.match(re)?.[1]?.trim() ?? "");
  return {
    title: pick(/<title[^>]*>([^<]*)<\/title>/i),
    description:
      pick(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
      pick(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']*)["']/i),
  };
}

function card(slug, labConfig, meta, thumbnail = null) {
  // "Airborne — Cloud Drift running shoes" → name "Airborne", tagline "Cloud Drift running shoes"
  const [name, ...rest] = (meta.title ?? "").split(/\s+[—–|·-]\s+/);
  return {
    title: labConfig.title ?? (name || titleCase(slug)),
    tagline: labConfig.tagline ?? rest.join(" — "),
    description: labConfig.description ?? meta.description ?? "",
    thumbnail,
  };
}

function gridPage(projects) {
  const listed = projects.filter((p) => p.status === "ok" || p.status === "external").sort((a, b) => a.card.title.localeCompare(b.card.title));
  const cards = listed
    .map((p) => {
      const href = p.status === "external" ? p.url : p.prefix;
      const initial = escapeHtml(p.card.title.charAt(0).toUpperCase());
      const image = p.card.thumbnail
        ? `<img src="${escapeHtml(p.card.thumbnail)}" alt="" loading="lazy" onerror="this.remove()">`
        : "";
      return `
      <a class="card" href="${escapeHtml(href)}"${p.status === "external" ? ' target="_blank" rel="noopener"' : ""}>
        <div class="thumb"><span>${initial}</span>${image}</div>
        <div class="body">
          <h2>${escapeHtml(p.card.title)}</h2>
          ${p.card.tagline ? `<p class="tagline">${escapeHtml(p.card.tagline)}</p>` : ""}
          ${p.card.description ? `<p class="description">${escapeHtml(p.card.description)}</p>` : ""}
          <span class="open">${p.status === "external" ? "Opens its own site ↗" : "Open project →"}</span>
        </div>
      </a>`;
    })
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Design Monks Lab</title>
<style>
  :root { --ink: #16161a; --ink-2: #5b5b66; --line: #e6e4df; --bg: #f6f5f1; --card: #fff; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.5 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }
  header, main, footer { max-width: 1240px; margin: 0 auto; padding: 0 24px; }
  header { padding-top: 64px; padding-bottom: 40px; }
  .eyebrow { font-size: 13px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-2); margin: 0 0 12px; }
  h1 { font-size: clamp(32px, 5vw, 52px); line-height: 1.05; letter-spacing: -.02em; margin: 0 0 16px; font-weight: 650; }
  header p.lede { max-width: 620px; color: var(--ink-2); margin: 0; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr)); gap: 24px; padding-bottom: 64px; }
  .card { display: flex; flex-direction: column; background: var(--card); border: 1px solid var(--line); border-radius: 14px; overflow: hidden; color: inherit; text-decoration: none; transition: transform .2s ease, box-shadow .2s ease; }
  .card:hover { transform: translateY(-3px); box-shadow: 0 14px 34px -18px rgba(22, 22, 26, .35); }
  .card:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
  .thumb { position: relative; aspect-ratio: 16 / 10; background: #ecebe6; border-bottom: 1px solid var(--line); }
  .thumb span { position: absolute; inset: 0; display: grid; place-items: center; font-size: 48px; font-weight: 650; color: #c9c7c0; }
  .thumb img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: top; }
  .body { display: flex; flex-direction: column; gap: 6px; padding: 18px 20px 20px; flex: 1; }
  h2 { font-size: 19px; margin: 0; font-weight: 620; }
  .tagline { margin: 0; color: var(--ink); }
  .description { margin: 0; color: var(--ink-2); font-size: 14px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .open { margin-top: auto; padding-top: 10px; font-size: 14px; font-weight: 550; }
  footer { padding-bottom: 48px; color: var(--ink-2); font-size: 13px; }
</style>
</head>
<body>
<header>
  <p class="eyebrow">Design Monks R&amp;D</p>
  <h1>Lab</h1>
  <p class="lede">Concepts and prototypes. Each project opens on its own page. Brand names, numbers and people in them are placeholders.</p>
</header>
<main class="grid">${cards}
</main>
<footer>${listed.length} projects</footer>
</body>
</html>
`;
}

function notFoundPage() {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Not found · Design Monks Lab</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f5f1;color:#16161a;font:16px/1.5 ui-sans-serif,system-ui,sans-serif;text-align:center}a{color:inherit}</style></head>
<body><div><h1>Page not found</h1><p><a href="/">See all projects</a></p></div></body>
</html>
`;
}

function rulesOf(file) {
  return fs
    .readFileSync(file, "utf8")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
}

function prefixPath(p, prefix) {
  if (!p?.startsWith("/") || p.startsWith("//") || p.startsWith(`${prefix}/`)) return p;
  return `${prefix}${p}`;
}

function run(cmd, args, cwd, env = {}) {
  return spawnSync(cmd, args, { cwd, env: { ...process.env, ...env }, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function tail(result, lines = 30) {
  return `${result.stdout ?? ""}${result.stderr ?? ""}`.trim().split("\n").slice(-lines).join("\n");
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

function readJson(file) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : null;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function decode(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#x27;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&rsquo;/g, "’")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–");
}

function titleCase(slug) {
  return slug.replace(/(^|-)(\w)/g, (_, dash, c) => (dash ? " " : "") + c.toUpperCase());
}
