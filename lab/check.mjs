// Tests the built lab (lab/out/) the way a visitor sees it: serves it with `wrangler pages dev`, which applies
// _redirects, _headers and 404 pages like Cloudflare Pages, then opens every project in Chromium.
// A project fails if a page or file it loads is missing, if it loads anything from outside /projects/<folder>/,
// or if a link leaves its folder. Also screenshots each project's first page for the grid.
//
//   node check.mjs              every project in the last build
//   node check.mjs talkie lode  only these
//
// Exits 1 on any failure. In GitHub Actions the report goes to the run's Summary, with a fix-it note per project.

import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const here = import.meta.dirname;
const out = path.join(here, "out");
const PORT = Number(process.env.LAB_PORT ?? 8788);
const origin = `http://127.0.0.1:${PORT}`;
const MAX_PAGES = Number(process.env.LAB_MAX_PAGES ?? 12);
const MiB = 1024 * 1024;
// Cloudflare Pages limits (Free plan): https://developers.cloudflare.com/pages/platform/limits/
const FILE_LIMIT = 25 * MiB;
const FILE_WARN = 20 * MiB;
const COUNT_LIMIT = 20000;
const STATIC_ONLY = /\.(css|js|mjs|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|otf|mp4|webm|json|glb|gltf|wasm)$/i;

const build = JSON.parse(fs.readFileSync(path.join(here, ".lab-build.json"), "utf8"));
const only = process.argv.slice(2);
const projects = build.projects.filter((p) => only.length === 0 || only.includes(p.slug));

// slug → { errors: Set, warnings: Set }
const results = new Map(projects.map((p) => [p.slug, { errors: new Set(), warnings: new Set() }]));
const siteProblems = { errors: new Set(), warnings: new Set() };

for (const p of projects) {
  if (p.status === "error") results.get(p.slug).errors.add(p.error);
  for (const w of p.warnings ?? []) results.get(p.slug).warnings.add(w);
}

checkFiles();
checkReadme();

const server = await startServer();
// software WebGL, so 3D sites render (and can be screenshotted) on CI machines without a GPU
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
try {
  for (const p of projects.filter((p) => p.status === "ok")) {
    const started = Date.now();
    await checkProject(p);
    const r = results.get(p.slug);
    console.log(`${r.errors.size ? "FAIL" : "pass"}  ${p.slug} (${((Date.now() - started) / 1000).toFixed(1)}s)`);
  }
  // after the projects, whose screenshots are the home page's thumbnails
  await checkGrid();
} finally {
  await browser.close();
  server.kill();
}

report();

// File sizes and count, against the Pages limits
function checkFiles() {
  let count = 0;
  for (const file of walk(out)) {
    count++;
    const size = fs.statSync(file).size;
    const rel = path.relative(out, file);
    const slug = rel.startsWith("projects/") ? rel.split(path.sep)[1] : null;
    if (slug && !results.has(slug)) continue; // not in this run
    const bucket = slug ? results.get(slug) : siteProblems;
    const mb = (size / MiB).toFixed(1);
    if (size > FILE_LIMIT) bucket.errors.add(`\`${rel}\` is ${mb} MB. Cloudflare Pages refuses files over 25 MiB: compress it, or host it elsewhere (e.g. R2) and link to it.`);
    else if (size > FILE_WARN) bucket.warnings.add(`\`${rel}\` is ${mb} MB, close to the 25 MiB limit per file.`);
  }
  if (count > COUNT_LIMIT) siteProblems.errors.add(`The lab has ${count} files; Cloudflare Pages (Free) allows ${COUNT_LIMIT}.`);
  else if (count > COUNT_LIMIT * 0.9) siteProblems.warnings.add(`The lab has ${count} files, close to the ${COUNT_LIMIT} limit.`);
}

// build.mjs rewrites the project table in README.md; the committed README must match it
function checkReadme() {
  const repo = path.resolve(here, "..");
  const diff = spawnSync("git", ["diff", "--unified=0", "--", "README.md"], { cwd: repo, encoding: "utf8" }).stdout ?? "";
  if (!diff.trim()) return;
  const slugs = [...new Set([...diff.matchAll(/^[+-]\| \[`([a-z0-9-]+)`\]/gm)].map((m) => m[1]))];
  const build = slugs.length ? `npm run build -- ${slugs.join(" ")}` : "npm run build";
  const msg =
    `README.md's project table is out of date${slugs.length ? ` (${slugs.join(", ")})` : ""}. ` +
    `Fix: \`cd lab && npm install && ${build}\`, then commit the changed README.md and push.`;
  // in CI it blocks the merge; locally it is a reminder to commit what the build just wrote
  if (process.env.CI) siteProblems.errors.add(msg);
  else siteProblems.warnings.add(`${msg} (Locally this is expected right after a build.)`);
}

async function startServer() {
  const bin = path.join(here, "node_modules", ".bin", "wrangler");
  const child = spawn(bin, ["pages", "dev", "out", "--port", String(PORT), "--ip", "127.0.0.1", "--compatibility-date", "2026-10-28"], {
    cwd: here,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, WRANGLER_SEND_METRICS: "false", WRANGLER_HIDE_BANNER: "true" },
  });
  let log = "";
  child.stdout.on("data", (d) => (log += d));
  child.stderr.on("data", (d) => (log += d));
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(`${origin}/`)).ok) return child;
    } catch {}
    if (child.exitCode !== null) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  child.kill();
  throw new Error(`wrangler pages dev didn't start:\n${log.slice(-2000)}`);
}

async function checkGrid() {
  const res = await fetch(`${origin}/`);
  if (!/noindex/.test(res.headers.get("x-robots-tag") ?? "")) siteProblems.errors.add("The grid page is missing the `X-Robots-Tag: noindex` header (lab/out/_headers).");
  const missing = await fetch(`${origin}/projects/__lab-missing__/x.js`);
  if (missing.status !== 404) siteProblems.errors.add(`A missing file returns ${missing.status} instead of 404 (is lab/out/404.html there?).`);

  // The home page itself (lab/home/): it runs without errors, plays its intro to the end, and links every project
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e.message).split("\n")[0]));
  page.on("response", (r) => {
    const where = new URL(r.url()).pathname;
    if (new URL(r.url()).origin !== origin || r.status() < 400) return;
    // a missing screenshot only costs the tile its picture (it shows the name instead): the project's own warning says why
    if (where.startsWith("/thumbs/")) siteProblems.warnings.add(`Home page: no thumbnail at \`${where}\`, its tile shows the project's name.`);
    else errs.push(`${where} returns ${r.status()}`);
  });
  try {
    await page.goto(`${origin}/`, { waitUntil: "load", timeout: 30000 });
    await page.waitForFunction(() => !document.documentElement.matches(".intro, .intro-out"), null, { timeout: 15000 })
      .catch(() => errs.push("the intro didn't finish within 15 s"));
    const linked = await page.$$eval("a.tile", (as) => as.map((a) => new URL(a.href).pathname));
    const expected = build.projects.filter((p) => p.status === "ok").map((p) => p.prefix);
    for (const want of expected) if (!linked.includes(want)) errs.push(`no link to ${want}`);
  } catch (e) {
    errs.push(String(e.message).split("\n")[0]);
  }
  await context.close();
  for (const e of new Set(errs)) siteProblems.errors.add(`Home page (lab/home/): ${e}.`);
}

async function checkProject(p) {
  const { errors, warnings } = results.get(p.slug);
  const prefix = p.prefix;
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  page.on("response", async (res) => {
    const url = new URL(res.url());
    // blob: and data: URLs are made by the page itself; only real requests to the lab count
    if (!url.protocol.startsWith("http") || url.origin !== origin) return;
    const where = url.pathname;
    const type = res.request().resourceType();
    const status = res.status();
    if (!where.startsWith(prefix) && where !== "/favicon.ico") {
      errors.add(`It loads \`${where}\` from the site root, outside \`${prefix}\` (status ${status}).`);
    } else if (status >= 400) {
      errors.add(`\`${where}\` returns ${status}.`);
    } else if (status < 300 && type !== "document" && (STATIC_ONLY.test(where) || ["stylesheet", "script", "image", "font"].includes(type))) {
      const contentType = res.headers()["content-type"] ?? "";
      if (contentType.includes("text/html") && !/\.html?$/i.test(where)) errors.add(`\`${where}\` returns a web page instead of the file (it is probably missing).`);
    }
  });
  page.on("requestfailed", (req) => {
    const url = new URL(req.url());
    if (url.protocol.startsWith("http") && url.origin === origin && !/ERR_ABORTED/.test(req.failure()?.errorText ?? "")) errors.add(`\`${url.pathname}\` failed to load (${req.failure()?.errorText}).`);
  });
  page.on("pageerror", (err) => warnings.add(`JavaScript error: ${String(err.message).split("\n")[0].slice(0, 200)}`));

  // Without the trailing slash, the folder URL should redirect rather than 404
  const bare = await fetch(`${origin}${prefix.slice(0, -1)}`, { redirect: "manual" });
  if (bare.status >= 400) warnings.add(`\`${prefix.slice(0, -1)}\` (no trailing slash) returns ${bare.status}.`);

  const queue = [prefix];
  const seen = new Set(queue);
  let visited = 0;
  while (queue.length && visited < MAX_PAGES) {
    // Pages redirects a.html to a (and dir/index.html to dir/): open that address directly, since following the
    // redirect sometimes raced the page in CI ("interrupted by another navigation", seen on ossia/piece.html)
    const where = queue.shift().replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    visited++;
    let res;
    try {
      // one retry: a busy CI runner sometimes misses the first load (ossia's 3D pages, unchanged code). Park the tab
      // on a blank page first, so the late first load can't cut off the retry ("interrupted by another navigation").
      res = await page.goto(origin + where, { waitUntil: "domcontentloaded", timeout: 45000 }).catch(async () => {
        await page.goto("about:blank", { timeout: 15000 }).catch(() => {});
        await page.waitForTimeout(2000);
        return page.goto(origin + where, { waitUntil: "domcontentloaded", timeout: 60000 });
      });
      // big videos and slow third parties may never settle: give them time, then test what loaded
      await page.waitForLoadState("load", { timeout: 20000 }).catch(() => warnings.add(`\`${where}\` was still loading after 20 s.`));
      await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
    } catch (e) {
      errors.add(`\`${where}\` didn't load: ${String(e.message).split("\n")[0]}`);
      continue;
    }
    if (!res) continue;
    const landed = new URL(page.url());
    if (landed.origin === origin && !landed.pathname.startsWith(prefix)) {
      errors.add(`\`${where}\` ends up at \`${landed.pathname}\`, outside \`${prefix}\` (a redirect or script sends visitors away).`);
      continue;
    }
    if (visited === 1) {
      if (!/noindex/.test(res.headers()["x-robots-tag"] ?? "")) errors.add("The first page is missing the `X-Robots-Tag: noindex` header.");
      if (!p.customThumbnail) {
        await page.waitForTimeout(1200);
        await page.evaluate(() => window.scrollTo(0, 0));
        const file = path.join(out, "thumbs", `${p.slug}.jpg`);
        const shot = () => page.screenshot({ path: file, type: "jpeg", quality: 82, animations: "disabled", timeout: 15000 });
        // heavy WebGL pages never settle for Playwright's screenshot on CI's software renderer: take the frame as is
        const raw = async () => {
          const cdp = await context.newCDPSession(page);
          const { data } = await cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 82 });
          fs.writeFileSync(file, Buffer.from(data, "base64"));
        };
        await shot()
          .catch(() => page.waitForTimeout(1500).then(shot))
          .catch(raw)
          .catch((e) => warnings.add(`Couldn't take the screenshot for the grid: ${String(e.message).split("\n")[0]}`));
      }
    }

    // Files the page points at but the browser didn't fetch (favicons, lazy images, preloads)
    const refs = await page
      .$$eval("link[href]:not([rel~=preconnect]):not([rel~=dns-prefetch]), img[src], script[src], source[src], video[src], audio[src], video[poster]", (els) =>
        els.map((e) => e.href || e.currentSrc || e.src || e.poster).filter(Boolean),
      )
      .catch(() => []);
    for (const ref of refs) {
      let url;
      try {
        url = new URL(ref);
      } catch {
        continue;
      }
      if (url.protocol.startsWith("http") && url.origin === origin && !url.pathname.startsWith(prefix)) {
        errors.add(`\`${where}\` points at \`${url.pathname}\`, outside \`${prefix}\`.`);
      }
    }

    const links = await page.$$eval("a[href]", (as) => as.map((a) => a.href)).catch(() => []);
    for (const href of links) {
      let url;
      try {
        url = new URL(href);
      } catch {
        continue;
      }
      if (url.origin !== origin) continue;
      if (!url.pathname.startsWith(prefix)) {
        errors.add(`A link on \`${where}\` goes to \`${url.pathname}\`, outside \`${prefix}\`.`);
        continue;
      }
      const target = url.pathname;
      const isPage = !/\.[a-z0-9]+$/i.test(target) || /\.html?$/i.test(target);
      if (isPage && !seen.has(target)) {
        seen.add(target);
        queue.push(target);
      }
    }
  }
  await context.close();
}

function report() {
  const failing = [...results].filter(([, r]) => r.errors.size);
  const warned = [...results].filter(([, r]) => !r.errors.size && r.warnings.size);
  const ok = siteProblems.errors.size === 0 && failing.length === 0;
  const lines = [];
  lines.push(ok ? "## Lab check passed" : "## Lab check failed");
  lines.push("");
  lines.push(`${projects.filter((p) => p.status === "ok").length} projects tested, ${failing.length} failing.`);
  if (siteProblems.errors.size || siteProblems.warnings.size) {
    lines.push("", "### The lab itself");
    for (const e of siteProblems.errors) lines.push(`- ❌ ${e}`);
    for (const w of siteProblems.warnings) lines.push(`- ⚠️ ${w}`);
  }
  for (const [slug, r] of failing) {
    const errs = [...r.errors];
    lines.push("", `### ❌ ${slug}`, "");
    for (const e of errs.slice(0, 15)) lines.push(`- ${e.includes("\n") ? `\n\n\`\`\`\n${e}\n\`\`\`\n` : e}`);
    if (errs.length > 15) lines.push(`- …and ${errs.length - 15} more.`);
    for (const w of r.warnings) lines.push(`- ⚠️ ${w}`);
    lines.push("", "<details><summary>Fix it: paste this to your coding agent in this repo</summary>", "", "```text");
    lines.push(
      `The lab check failed for ${slug}/. The lab (see CLAUDE.md, "The lab") serves this project under /projects/${slug}/ instead of /, and these things break there:`,
      ...errs.slice(0, 15).map((e) => `- ${e.split("\n")[0].replace(/`/g, "")}`),
      `Fix the project so every file and link works under /projects/${slug}/, and still works at / with npm run dev in the project.`,
      `Check with: cd lab && npm install && npm run build -- ${slug} && npm run check -- ${slug}`,
    );
    lines.push("```", "", "</details>");
  }
  if (warned.length) {
    lines.push("", "### Warnings (don't block the merge)");
    for (const [slug, r] of warned) for (const w of r.warnings) lines.push(`- ${slug}: ${w}`);
  }
  const text = lines.join("\n");
  console.log(`\n${text}`);
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
  process.exitCode = ok ? 0 : 1;
}

function* walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}
