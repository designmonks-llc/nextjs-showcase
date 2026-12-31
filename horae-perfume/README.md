# Horae Perfume House

A concept store for a fictional perfume house: six perfumes, each made for one hour, along a timeline that moves from first light to the small hours. Concept by Design Monks.

- Live: https://lab.designmonks.co/projects/horae-perfume/
- Preview (`dev` branch): https://dev.dm-lab.pages.dev/projects/horae-perfume/

## Structure

A static site in `site/` (no build step). `npm run build:cf` copies `site/` to `out/`, which the lab serves.

Everything is in `index.html`. Nothing is sold or shipped.

## Run locally

`npm run dev`, or any static server pointed at `site/`.
