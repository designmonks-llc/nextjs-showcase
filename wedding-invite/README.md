# DesignMonks & DevMonks Wedding Invite

A playful wedding e-invite for DesignMonks and DevMonks: touch the glitter to scatter it, then open the invitation. Concept by Design Monks.

- Live: https://lab.designmonks.co/projects/wedding-invite/
- Preview (`dev` branch): https://dev.dm-lab.pages.dev/projects/wedding-invite/

## Structure

A static site in `site/` (no build step). `npm run build:cf` copies `site/` to `out/`, which the lab serves.

Everything is in `index.html`, including the names and date.

## Run locally

`npm run dev`, or any static server pointed at `site/`.
