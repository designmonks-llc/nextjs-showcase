# Design Monks Next.js projects on Cloudflare

Each top-level folder is a separate project (mostly Next.js) that runs as its own Cloudflare Worker. Clients get
the Worker's link (`<name>.devmonks.workers.dev`, or a custom domain added later in Cloudflare).

`starter/` is a working project and the place to start a new one. `README.md` is the short version for people.

## How deploys work

Two branches deploy, each to its own Worker:

| Branch | Deploys | URL |
|---|---|---|
| `main` | the top level of `wrangler.jsonc` | `<name>.devmonks.workers.dev`, plus its custom domain |
| `dev` | `env.dev` in `wrangler.jsonc` | `<name>-dev.devmonks.workers.dev` |

Work lands on `dev`, gets checked on the preview, then is merged into `main`. Other branches don't deploy.

Both URLs appear on their own: nothing is set up in Cloudflare. The first push of a new folder to `dev` creates
`<name>-dev`, and the first merge into `main` creates `<name>`. Each Actions run lists the URLs it deployed in
its summary (Actions → the run → Summary).

`.github/workflows/deploy.yml` runs on every push to either branch:

1. It checks every `wrangler.jsonc` in the repo for the naming rule (see "The project contract") and stops the
   whole run if one breaks it. It also stops the run if a project has no `env.dev`.
2. It finds the top-level folders the push changed that contain a `wrangler.jsonc`. A new folder is picked up
   automatically; nothing has to be registered.
3. For each one, in that folder: `npm ci`, `npm run build:cf`, `wrangler deploy`, then
   `wrangler d1 migrations apply <binding> --remote` for every D1 binding with a `migrations_dir`. On `dev`,
   each of these gets `--env dev`, so it touches only the dev Worker and dev's own resources.
4. The deploy creates the Worker, and any D1/KV/R2 resource it binds to, if they don't exist yet (see
   "Bindings" below). CI never writes to the repo.
5. The job summary on the Actions run lists each Worker's URL.

To redeploy without a code change: Actions → Deploy → Run workflow, pick the branch, with folder names or
empty for all.

The Cloudflare account is saiful@devmonks.co, shared with devmonks-co/shopify-headless-showcase. CI uses the
repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`; locally, `npx wrangler login` with that account.

## The project contract

A folder deploys if, and only if, it has:

- `wrangler.jsonc` with a `name` that starts with `dm-` and is unique across the repo (it becomes the Worker
  name and the URL). No `account_id`: the account comes from CI.
- An `env.dev` block in `wrangler.jsonc`, even an empty one (`"env": { "dev": {} }`). Without it Wrangler only
  warns on `--env dev` and deploys over the live Worker, so CI rejects the project.

The `dm-` prefix exists because the Cloudflare account also holds devmonks' Workers, and deploying a name that
already exists replaces that Worker without warning. CI rejects a name without the prefix, and two folders with
the same name (the usual cause: a copied `starter/` whose name wasn't changed). Environment names
(`env.<env>.name`, or `<name>-<env>` when unset) follow the same rule.
- `package.json` with a `package-lock.json` (CI uses `npm ci`) and a `build:cf` script that leaves everything
  `wrangler deploy` needs (the `main` script, the `assets.directory`) on disk.

Folders without a `wrangler.jsonc` are ignored, so shared docs or tooling can live at the root.

## Creating a new project

Wrangler's flags and Cloudflare's recommended Next.js adapter change often. Check
https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/ before scaffolding rather than going
from memory.

Pick the shape first:

- **Static site** (every route prerendered). Copy `starter/`: `output: "export"` in `next.config.ts`,
  `assets.directory: "./out"`, no Worker script. Prefer this: cheapest, fastest, fewest moving parts. Things that
  need a server at request time (route handlers reading the request, `next/image` optimization, middleware)
  won't build. If the site needs a small API (forms, a database), add `main` pointing at a Worker script that
  handles `/api/*`, and `run_worker_first: ["/api/*"]` under `assets`.
  Redirects go in `public/_redirects` (e.g. `/  /app/  302`), which Cloudflare applies before serving any page.
  Don't redirect from a page with `router.replace` in an effect: it worked locally and left a blank page on
  Cloudflare (`heatline/`). `next dev` ignores `_redirects`, so keep the page too if you need it in development.
- **Server-rendered Next.js** (SSR, server actions, middleware). Scaffold with
  `npm create cloudflare@latest -- <folder> --framework=next` from the repo root, which sets up whatever adapter
  Cloudflare currently recommends. Then make `build:cf` run that adapter's build step only (for OpenNext,
  `opennextjs-cloudflare build`, whose output `.open-next/worker.js` and `.open-next/assets` the generated
  `wrangler.jsonc` already points at), and check the deploy step it scaffolded is equivalent to plain
  `wrangler deploy`. If it isn't, change the workflow rather than special-casing the project.

Then, for either shape:

1. Set `name` (`dm-` + the project) and a recent `compatibility_date` in `wrangler.jsonc`; remove any
   `account_id`. Set the same name in `package.json`.
2. Add `build:cf` to `package.json` if it isn't there, run `npm install` so the lock file is current.
3. Check locally: `npm run build:cf && npx wrangler deploy --dry-run`.
4. Commit and push to `main`. The first deploy creates the Worker.

## Bindings (D1, KV, R2)

Declare bindings by name, with no IDs. On every deploy Wrangler (automatic provisioning) reuses the resource the
live Worker is already bound to, else one with that name in the account, else creates it. So deploys are
repeatable and the config never needs an ID.

```jsonc
"d1_databases": [{ "binding": "DB", "database_name": "<name>-db", "migrations_dir": "worker/migrations" }],
"r2_buckets": [{ "binding": "FILES", "bucket_name": "<name>-files" }],
"kv_namespaces": [{ "binding": "CACHE" }]
```

- Always give D1 a `database_name` and R2 a `bucket_name`, prefixed with the project's `name` so projects never
  share one by accident. KV has no name field; after the first deploy it is found through the Worker's binding.
- Never add IDs (`database_id`, `id`). A local, interactive `wrangler deploy` writes the IDs of anything it
  created into `wrangler.jsonc`; discard that change. `npx wrangler d1 list` shows IDs when you need one.
- Migrations: `npx wrangler d1 migrations create <binding> <what_it_does>` adds a numbered SQL file. CI applies
  pending ones after each deploy. Locally: `npx wrangler d1 migrations apply <binding> --local`.
- After changing bindings, run `npx wrangler types` so the `Env` types match.

## Custom domains

Each project gets its own domain (e.g. `example.com`). Until it has one, it works on
`https://<name>.devmonks.workers.dev`, which keeps working afterwards too and doubles as a preview link.

A Worker can only use a domain whose DNS is run by Cloudflare, in the Dev Monks account. A CNAME from
Namecheap, Vercel or any other DNS provider to `*.workers.dev` does not work. The registration can stay where
it is (Namecheap, Vercel...); only the DNS moves.

### Moving a domain's DNS to Cloudflare (once per domain)

Do this when the project is ready for the client: once it is done, the domain serves the Worker.

1. Cloudflare dashboard → Add a domain → Free plan. Cloudflare scans the current DNS and copies the records it
   finds.
2. Compare the copied records with the old provider's list, and add what the scan missed (unusual subdomains,
   DKIM keys such as `google._domainkey`):
   - Namecheap: Domain List → Manage → Advanced DNS.
   - Vercel: Domains → the domain → DNS Records, or `vercel dns ls <domain>`.
   - A BIND zone file, if the provider exports one, can be loaded in one go: DNS → Records → Import.
   Keep email records (MX, SPF, DKIM, DMARC) exactly as they were, or mail breaks.
3. Delete the copied root and `www` A/AAAA/CNAME records that point at the old host: the Worker's custom
   domain can't be created over a CNAME, and Cloudflare creates the right records itself.
4. At the registrar, replace the nameservers with the two Cloudflare shows:
   - Namecheap: Domain List → Manage → Nameservers → Custom DNS.
   - Vercel: Domains → the domain → Nameservers.
   Wait until Cloudflare shows the domain as Active (minutes to a few hours).
5. Claim the hostnames in the project's `wrangler.jsonc` and push to `main` (next section).
6. If the domain was attached to a Vercel project, remove it there.

### Pointing a domain at a project

In the project's `wrangler.jsonc`, one entry per hostname (no wildcards, no paths; the root and `www` are two):

```jsonc
"routes": [
  { "pattern": "example.com", "custom_domain": true },
  { "pattern": "www.example.com", "custom_domain": true }
]
```

The next CI deploy attaches them; Cloudflare creates the DNS records and the TLS certificate (a few minutes,
during which the hostname may show a TLS error). Keep domains in the config rather than adding them in the
dashboard (Worker → Settings → Domains & Routes), so the repo stays the record of what serves where.

- To turn the `workers.dev` link off once the domain is live: `"workers_dev": false`.
- If the deploy fails on permissions, the CI token (`CLOUDFLARE_API_TOKEN`) has Workers Routes Edit on all
  zones; it may also need Zone → DNS Edit.
- A client who won't move their DNS to our account: that needs Cloudflare for SaaS (custom hostnames) set up on
  one of our zones, which is not in place yet.

## Secrets

CI does not set Worker secrets. Set them once per Worker with `npx wrangler secret put <NAME>` (it prompts for
the value) or in the dashboard; deploys keep them. Never put secret values in `wrangler.jsonc`, commands or
commits; local values go in `.dev.vars`, which is git-ignored.

## The dev environment

`env.dev` inherits the top-level settings (`main`, `assets`, `compatibility_date`, vars) but not bindings or
routes:

- Declare dev's own D1/R2/KV in `env.dev`, named `<name>-dev-db` and so on, so the preview never writes to live
  data. If `env.dev` declares none, the dev Worker has no bindings at all.
- Never put a custom domain in `env.dev`. The preview stays on `workers.dev`.
- Secrets are per Worker: set them for dev with `npx wrangler secret put <NAME> --env dev`.
- To deploy dev by hand: `npm run build:cf && npx wrangler deploy --env dev`.
