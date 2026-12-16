// Builds the lab: one static site that holds every project under /projects/<folder>/, with a home page of them at /
// (lab/home/: a helix or a grid of the projects).
// Each project is built with its own tools, in its own folder, then its output is copied into lab/out/.
// See ../CLAUDE.md, "The lab".
//
//   node build.mjs              every project
//   node build.mjs talkie lode  only these (handy locally; the home page then lists only these)
//
// Writes lab/out/ (what Pages serves) and lab/.lab-build.json (what check.mjs tests).

import { parse } from "jsonc-parser";
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(import.meta.dirname, "..");
const out = path.join(import.meta.dirname, "out");
const only = process.argv.slice(2);
const ci = Boolean(process.env.CI);
const LAB_URL = "https://lab.designmonks.co";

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

for (const p of projects) if (p.status === "ok" || p.status === "external") p.author = await authorOf(p.slug);

fs.writeFileSync(path.join(out, "index.html"), homePage(projects));
writeReadmeTable(projects);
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
    return { ...base, status: "external", url: labConfig.external, card: card(slug, labConfig, {}), pageTitle: labConfig.title ?? null };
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
    pageTitle: meta.title || null,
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

// Who made each project, from git: the author of the commit that first added its folder. Shown as their GitHub
// username when the commit is linked to one (the commit email is a GitHub noreply address, or GitHub's API knows
// it), otherwise as the name in the commit. Nothing is typed in by hand. Emails never leave this function.
async function authorOf(slug) {
  const authorCache = (authorOf.cache ??= new Map()); // a declared const here would not exist yet: this runs from the top
  if (run("git", ["rev-parse", "--is-shallow-repository"], repo).stdout?.trim() !== "false") {
    if (!authorOf.warned) console.warn("git history is missing (shallow clone): projects get no author. In CI, check out with fetch-depth: 0.");
    authorOf.warned = true;
    return null;
  }
  const log = run("git", ["log", "--diff-filter=A", "--format=%H%x09%an%x09%ae%x09%cI", "--", slug], repo).stdout?.trim();
  if (!log) return null; // not committed yet
  const [sha, name, email, added] = log.split("\n").at(-1).split("\t");
  if (!authorCache.has(sha)) authorCache.set(sha, githubLogin(sha, email));
  const login = await authorCache.get(sha);
  return login ? { key: `gh:${login.toLowerCase()}`, name: login, added } : { key: `git:${name.toLowerCase()}`, name, added };
}

async function githubLogin(sha, email) {
  const noreply = email.match(/^(?:\d+\+)?([^@]+)@users\.noreply\.github\.com$/i);
  if (noreply) return noreply[1];
  const repoName = process.env.GITHUB_REPOSITORY ?? run("git", ["remote", "get-url", "origin"], repo).stdout?.match(/github\.com[:/](.+?)(?:\.git)?\s*$/)?.[1];
  if (!repoName) return null;
  // GitHub only knows commits that were pushed: when the folder's commit isn't yet (a build before the first push),
  // ask about the same author's latest commits that are on GitHub. Only commit ids are sent, never the email.
  const escaped = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pushed = run("git", ["log", "--remotes=origin", `--author=<${escaped}>`, "-n", "3", "--format=%H"], repo).stdout?.split("\n").filter(Boolean) ?? [];
  for (const id of [sha, ...pushed.filter((id) => id !== sha)]) {
    const login = await commitLogin(repoName, id);
    if (login !== undefined) return login; // undefined: GitHub doesn't know this commit, try the next
  }
  return null;
}

// The GitHub login of a commit's author: a login, null (a known commit whose email isn't linked to an account),
// or undefined (GitHub couldn't answer for this commit).
async function commitLogin(repoName, sha) {
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    try {
      const res = await fetch(`https://api.github.com/repos/${repoName}/commits/${sha}`, {
        headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "user-agent": "dm-lab-build" },
      });
      if (res.ok) return (await res.json()).author?.login ?? null;
    } catch {}
    return undefined;
  }
  // locally, the GitHub CLI if it is installed and signed in
  const gh = run("gh", ["api", `repos/${repoName}/commits/${sha}`, "--jq", ".author.login // empty"], repo);
  return gh.status === 0 ? gh.stdout.trim() || null : undefined;
}

// The home page: lab/home/index.html with the projects filled in, plus its CSS and JS in /_home/.
// Newest project first (by when its folder was added), then by name.
function homePage(projects) {
  const listed = projects
    .filter((p) => p.status === "ok" || p.status === "external")
    .sort((a, b) => (b.author?.added ?? "").localeCompare(a.author?.added ?? "") || a.card.title.localeCompare(b.card.title));
  const home = path.join(import.meta.dirname, "home");
  fs.mkdirSync(path.join(out, "_home"), { recursive: true });
  const hash = crypto.createHash("sha256");
  for (const f of ["home.css", "home.js", "favicon.svg"]) {
    const bytes = fs.readFileSync(path.join(home, f));
    hash.update(bytes);
    fs.writeFileSync(path.join(out, "_home", f), bytes);
  }
  const data = listed.map((p) => ({
    slug: p.slug,
    href: p.status === "external" ? p.url : p.prefix,
    external: p.status === "external",
    title: p.card.title,
    tagline: p.card.tagline,
    author: p.author?.name ?? "",
    key: p.author?.key ?? "",
  }));
  const tiles = listed
    .map((p, i) => {
      const d = data[i];
      const label = [d.title, d.tagline, d.author && `by ${d.author}`].filter(Boolean).join(", ");
      const img = p.card.thumbnail
        ? `<img src="${escapeHtml(p.card.thumbnail)}" alt="" decoding="async" draggable="false" onerror="this.parentNode.classList.add('noimg')">`
        : "";
      return `
        <li><a class="tile${img ? "" : " noimg"}" href="${escapeHtml(d.href)}"${d.external ? ' target="_blank" rel="noopener"' : ""} aria-label="${escapeHtml(label)}"><span class="ph" aria-hidden="true">${escapeHtml(d.title)}</span>${img}<span class="dim" aria-hidden="true"></span><span class="cap" aria-hidden="true"><b>${escapeHtml(d.title)}</b><span>${String(i + 1).padStart(2, "0")}</span></span></a></li>`;
    })
    .join("");
  // titles come from the projects' own pages: keep "<" out of the inline script
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return fs
    .readFileSync(path.join(home, "index.html"), "utf8")
    .replaceAll("{{VERSION}}", hash.digest("hex").slice(0, 10))
    .replace("{{TILES}}", () => tiles)
    .replace("{{DATA}}", () => json);
}

// The project table in ../README.md, between the lab:projects markers: who made each project, its page title and
// its lab link. Rows of projects not built in this run are kept as they are; rows of deleted folders go.
// check.mjs fails in CI when the committed README differs from what the build wrote.
function writeReadmeTable(projects) {
  const file = path.join(repo, "README.md");
  const START = "<!-- lab:projects:start -->", END = "<!-- lab:projects:end -->";
  let text = fs.readFileSync(file, "utf8");
  if (!text.includes(START) || !text.includes(END)) text = `${text.trimEnd()}\n\n## Projects\n\n${START}\n${END}\n`;
  const [head, rest] = text.split(START);
  const [table, tail] = rest.split(END);

  const allFolders = new Set(fs.readdirSync(repo).filter((d) => fs.existsSync(path.join(repo, d, "wrangler.jsonc"))));
  const rows = new Map();
  for (const line of table.split("\n")) {
    const slug = line.match(/^\| \[`([a-z0-9-]+)`\]/)?.[1];
    if (slug && allFolders.has(slug)) rows.set(slug, line);
  }
  const cell = (s) => String(s ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
  for (const p of projects) {
    if (p.status === "hidden") rows.delete(p.slug);
    if (p.status !== "ok" && p.status !== "external") continue; // a failed build keeps its old row
    const who = !p.author ? "" : p.author.key.startsWith("gh:") ? `[@${p.author.name}](https://github.com/${p.author.name})` : cell(p.author.name);
    const url = p.status === "external" ? p.url : `${LAB_URL}${p.prefix}`;
    const link = p.status === "external" ? `[${cell(new URL(p.url).host)}](${url})` : `[lab${p.prefix}](${url})`;
    rows.set(p.slug, `| [\`${p.slug}\`](${p.slug}/) | ${cell(p.pageTitle || p.card.title)} | ${who} | ${link} |`);
  }
  const lines = [...rows.keys()].sort().map((k) => rows.get(k));
  const body = [
    "",
    "Written by `lab/build.mjs`: don't edit by hand. `By` is whoever added the folder (from git).",
    "",
    "| Project | Title | By | Lab |",
    "|---|---|---|---|",
    ...lines,
    "",
  ].join("\n");
  const next = `${head}${START}\n${body}${END}${tail}`;
  if (next !== fs.readFileSync(file, "utf8")) fs.writeFileSync(file, next);
}

function notFoundPage() {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Not found · Design Monks Lab</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0b;color:#f4f4f2;font:16px/1.5 ui-sans-serif,system-ui,sans-serif;text-align:center}h1{font-weight:800;letter-spacing:-.03em}a{color:#a87fff}</style></head>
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
