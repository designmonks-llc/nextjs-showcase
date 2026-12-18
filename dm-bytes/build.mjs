// DM Bytes in the lab: copies today's paper from Monks News (https://monks-news.vercel.app/paper/) into out/.
//
//   node build.mjs             fetch the latest paper into out/ (falls back to snapshot/ when Monks News is down)
//   node build.mjs --snapshot  fetch it into snapshot/ too, the copy that is committed as the fallback
//
// The paper changes every morning. The lab rebuilds on a schedule (../.github/workflows/lab.yml) so the copy
// stays current. Only the page's own files are copied: its HTML, stylesheet and icon. Fonts stay on Google Fonts.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SOURCE = "https://monks-news.vercel.app";
const PAGE = `${SOURCE}/paper/`;
// a fixed title: the lab's README table lists each page's title, and the paper's own title has the issue number
// and date in it, which would change the table every day. The cover still shows the issue and date.
const TITLE = "DM Bytes · The daily paper from Monks News";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "out");
const snapshot = path.join(here, "snapshot");
const saveSnapshot = process.argv.includes("--snapshot");

async function get(url, as = "text") {
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000), headers: { "user-agent": "dm-lab-build" } });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return as === "bytes" ? Buffer.from(await res.arrayBuffer()) : res.text();
}

// paths on monks-news.vercel.app that the page loads, e.g. "/_astro/x.css" (not "/", the home link)
const localRefs = (text) =>
  [...text.matchAll(/(?:href|src)="(\/[^"/][^"]*)"|url\(["']?(\/[^"')/][^"')]*)["']?\)/g)].map((m) => m[1] ?? m[2]);

function write(dir, rel, data) {
  const file = path.join(dir, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
}

async function fetchPaper() {
  let html = await get(PAGE);
  if (!html.includes('id="book"')) throw new Error(`${PAGE} no longer looks like the paper (no #book)`);

  const files = new Map(); // relative path in out/ -> contents
  for (const ref of new Set(localRefs(html))) {
    const rel = ref.split(/[?#]/)[0].replace(/^\//, "");
    let data = await get(SOURCE + ref, "bytes");
    if (rel.endsWith(".css")) {
      const css = data.toString("utf8");
      for (const inner of new Set(localRefs(css))) {
        const innerRel = inner.split(/[?#]/)[0].replace(/^\//, "");
        files.set(innerRel, await get(SOURCE + inner, "bytes"));
      }
      // relative to the stylesheet's folder, so they work under /projects/dm-bytes/
      const depth = rel.split("/").length - 1;
      data = Buffer.from(css.replace(/url\((["']?)\/(?!\/)/g, `url($1${"../".repeat(depth)}`));
    }
    files.set(rel, data);
    html = html.split(`"${ref}"`).join(`"${rel}"`);
  }

  // "← Monks News" leads back to the paper's own site, not the lab's home
  html = html.replace(/href="\/"/g, `href="${SOURCE}/"`);
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${TITLE}</title>`);
  files.set("index.html", html);
  return files;
}

let files;
try {
  files = await fetchPaper();
} catch (err) {
  if (!fs.existsSync(path.join(snapshot, "index.html"))) throw err;
  console.warn(`Couldn't fetch today's paper (${err.message}). Using the committed snapshot instead.`);
}

fs.rmSync(out, { recursive: true, force: true });
if (files) {
  for (const [rel, data] of files) write(out, rel, data);
  if (saveSnapshot) {
    fs.rmSync(snapshot, { recursive: true, force: true });
    for (const [rel, data] of files) write(snapshot, rel, data);
  }
  const issue = files.get("index.html").match(/class="dateline"><span>([^<]*)<\/span><span>([^<]*)/);
  console.log(`DM Bytes ${issue ? `${issue[1]}, ${issue[2]}` : ""}: ${files.size} files from ${PAGE}`);
} else {
  fs.cpSync(snapshot, out, { recursive: true });
}
