# Design Monks showcase projects

Every top-level folder is a project. All of them are published together in **the lab**, one site with a home page of
all the projects, each at `/projects/<folder>/`:

- **`dev`** → preview at `https://dev.dm-lab.pages.dev`. Push here first.
- **`main`** → live at `https://dm-lab.pages.dev`. Open a pull request from `dev` into `main` when the preview
  looks right. `main` takes nothing else.

The lab is hidden from search engines on purpose.

## Start a new project

1. Copy `starter/` to a new folder, e.g. `acme-landing/` (lowercase letters, digits and dashes: it becomes the
   URL).
2. In `acme-landing/package.json` and `acme-landing/wrangler.jsonc`, change `name` to `dm-acme-landing`.
3. `cd acme-landing && npm install && npm run dev`, then build the site.
4. Commit and push to `dev`. The Actions tab shows the check and the preview link.

Check before pushing:

```bash
cd lab && npm install && npm run build -- acme-landing && npm run check -- acme-landing
```

## When the check fails

The site works at `/` but breaks under `/projects/<folder>/`, almost always because of a path that starts with
`/`. Open the failed run (Actions → Lab → the run → Summary), copy the "Fix it" message for your project, and
paste it into Claude Code in this repo.

The rules behind it, and everything else (the card's title and picture, hiding a project, limits): `CLAUDE.md`.
