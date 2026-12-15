# Fairhollow

Landing page concept for Fairhollow, a private golf estate.

- Live: https://dm-lab.pages.dev/projects/fairhollow/
- Preview (`dev` branch): https://dev.dm-lab.pages.dev/projects/fairhollow/

## Structure

A static site in `site/` (HTML, CSS and JavaScript, no build step). `npm run build:cf` copies `site/` to
`out/`, which Cloudflare serves as static assets.

## Run locally

`npm run dev`, or any static server pointed at `site/`.

Concept work by Design Monks R&D. Brand names, numbers and people are placeholders.

The site is a Next.js static export built for the `/fairhollow/` base path, so it lives in `site/fairhollow/`
and `site/_redirects` sends `/` there.
