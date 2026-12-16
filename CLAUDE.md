# Design Monks showcase projects: the lab

Each top-level folder with a `wrangler.jsonc` is a project: a landing page or prototype, mostly Next.js or plain
HTML. All of them are published together in one static site, **the lab**, on Cloudflare Pages:

| Branch | Lab URL | Each project at |
|---|---|---|
| `main` | `https://lab.designmonks.co` (and `https://dm-lab.pages.dev`) | `/projects/<folder>/` |
| `dev` | `https://dev.dm-lab.pages.dev` | `/projects/<folder>/` |

The lab's home page (`lab/home/`: HTML template, CSS, JS; `lab/build.mjs` fills in the projects) shows every
project as a tile on a turning helix, or snapped into a grid with a filter by author. It plays an intro once per
browser session. Phones, reduced motion and fewer than 3 projects get the grid only; without JavaScript it is a
plain grid of the same links. Newest project first, by when its folder was added to git.

Each project's author is automatic, never typed in: the author of the commit that first added the folder, shown as
their GitHub username (or the commit's name when the commit email isn't linked to a GitHub account). CI needs the
full git history for this (`fetch-depth: 0` in `lab.yml`). There is no list of names to maintain.

`README.md` ends with a table of the projects (folder, page title, author, lab link), written by `lab/build.mjs`
between the `lab:projects` markers. Building a project updates its row; commit `README.md` with the project. In CI
the check fails when the committed table differs from what the build writes, and says which command fixes it.

The lab is not meant for search engines: every response
has `X-Robots-Tag: noindex, nofollow` (from `lab/build.mjs`). Don't add a `Disallow` to a robots.txt, or crawlers
never see that header.

`starter/` is the template for a new project and is not shown on the home page. `README.md` is the short version for
people.

## How work gets published

1. Work lands on `dev` (directly, or from a branch merged into `dev`).
2. Each push to `dev` runs `.github/workflows/lab.yml`: build every project, check them in a browser, deploy the
   preview to `dev.dm-lab.pages.dev`, even when the check fails, so the problem can be seen. The run's Summary
   (Actions → the run → Summary) lists each failure with a fix-it message to paste into a coding agent.
3. A pull request from `dev` into `main`. Its checks: `from-dev` (main only takes pull requests from `dev`) and
   `lab-check` (every project works under `/projects/<folder>/`).
4. The merge deploys the live lab, if the check passes.

`main` takes no direct pushes (GitHub ruleset "main: PRs only"). The lab is the only deploy in this repo.

Several people push to `dev`: `git pull` (rebase) before pushing, or the push is rejected. When someone asks to
"publish" or "make it live", that means the pull request from `dev` into `main` (step 3), never a push to `main`.

CI uses the repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` (the Dev Monks account,
saiful@devmonks.co, which also holds devmonks' own Workers). The Pages project `dm-lab` is a classic Pages
project, made through the Pages API: `wrangler pages project create` now makes a Worker instead, so don't use it.

## The project contract

A folder is a project if, and only if, it has a `wrangler.jsonc`. The lab reads only `assets.directory` from it
(default `out`); nothing deploys the folder on its own. It also needs:

- A folder name of lowercase letters, digits and dashes: it becomes the URL `/projects/<folder>/`.
- `package.json` with a `package-lock.json` (CI uses `npm ci`) and a `build:cf` script that leaves the finished
  static site in `assets.directory`.
- A static site only: no `main` (Worker script) in `wrangler.jsonc`. The build fails a project that has one.

Optional `lab.json` in the folder, for the project's card:

```json
{ "title": "Talkie", "tagline": "Conversational AI agent builder", "description": "…", "thumbnail": "card.jpg" }
```

Without it, the card takes the title and description from the project's `index.html`, and the thumbnail is a
screenshot taken by the check. `"hidden": true` leaves the project off the home page (it is still built and
served). `"external": "https://…"` makes the card link to a site hosted elsewhere instead of building the folder.

## Paths: the one rule that breaks projects

In the lab a project lives under `/projects/<folder>/`, not at `/`. A path that starts with `/` points at the
lab's root and 404s.

**Plain HTML sites** (copied to `out/` by `build:cf`): the build rewrites root paths for you (`src="/img/a.png"`,
`href="/about/"`, `url("/font.woff2")` in HTML, CSS, JS, JSON and SVG files). Relative paths (`img/a.png`) need
nothing. A path assembled from pieces in JavaScript (`"/" + folder + "/a.png"`) is not rewritten: write it
relative.

**Next.js sites** (`output: "export"`): `next.config.ts` must read `LAB_BASE_PATH` (copy the lines from
`starter/next.config.ts`); the lab sets it to `/projects/<folder>` for its build. Next then prefixes `<Link>`, the
router and its own files, but not:

- `<img src>`, `next/image` `src`, inline `style` URLs, metadata icon URLs: write `asset("/file.png")` from
  `src/lib/asset.ts` (copy it from `starter/`).
- CSS `url("/file.png")`: write a path relative to the CSS file, e.g. `url("../../public/file.png")`, so the
  bundler copies it.

`public/_redirects` and `public/_headers` work: the build moves their rules under the project's prefix.

## Creating a new project

1. Copy `starter/` to a new folder, e.g. `acme-landing/`, and set `name` in `package.json` and `wrangler.jsonc`
   (`dm-acme-landing`; the name is not used for deploying, it just stays unique).
2. `npm install && npm run dev`, build the site. Use `asset()` for files in `public/` (see above).
3. Check it in the lab locally:
   `cd lab && npm install && npm run build -- acme-landing && npm run check -- acme-landing`
   (`npm run preview` in `lab/` serves the result at http://localhost:8788).
4. Push to `dev`, check `https://dev.dm-lab.pages.dev/projects/acme-landing/`, then open a pull request from
   `dev` into `main`.

Static export only: anything that needs a server at request time (route handlers reading the request,
`next/image` optimization, middleware, server actions, a database) won't build. Redirects go in
`public/_redirects` (e.g. `/  /app/  302`); don't redirect from a page with `router.replace` in an effect, it
left a blank page on Cloudflare (`heatline/`).

## Limits the check enforces

- 25 MiB per file (Cloudflare Pages); the check warns above 20 MiB. Compress big videos.
- 20,000 files for the whole lab (Pages Free plan; 100,000 on a paid plan).

## History

Until December 2026 each folder also deployed as its own Worker (`dm-<folder>.devmonks.workers.dev`, and
`-dev`) through `.github/workflows/deploy.yml`, with bindings, custom domains and secrets documented here. That
was removed for the lab. If a project ever needs its own server or a client's domain, restore that workflow and
section from git history (`git log -- .github/workflows/deploy.yml`) rather than starting over.
