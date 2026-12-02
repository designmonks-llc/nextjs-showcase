# Design Monks Next.js projects

Every top-level folder is its own site, deployed by two branches:

- **`dev`** → preview at `https://<name>-dev.devmonks.workers.dev`. Push here first.
- **`main`** → live at `https://<name>.devmonks.workers.dev`, and its custom domain once it has one. Merge `dev`
  into `main` when the preview looks right.

## Start a new project

1. Copy `starter/` to a new folder, e.g. `acme-landing/`.
2. In `acme-landing/wrangler.jsonc` and `acme-landing/package.json`, change `name` to `dm-acme-landing`.
   It must start with `dm-` and be unique, or the deploy fails. Keep the `env.dev` block.
3. `cd acme-landing && npm install && npm run dev`, then build the site.
4. Commit and push to `dev`. The Actions tab shows the deploy and the preview link. Then merge into `main`.

Check before pushing: `npm run build:cf && npx wrangler deploy --dry-run`.

The site is a static export: every page is built ahead of time. For anything beyond that (an API, a database,
server rendering, a custom domain, secrets), see `CLAUDE.md`, or ask Claude Code in this repo.
