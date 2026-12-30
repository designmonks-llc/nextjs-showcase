# Marvaux MX 40

A concept store for a fictional Swiss watchmaker: a chronograph you can turn, take apart by scrolling and configure before adding it to the bag. Concept by Design Monks.

- Live: https://lab.designmonks.co/projects/marvaux-mx40/
- Preview (`dev` branch): https://dev.dm-lab.pages.dev/projects/marvaux-mx40/

## Structure

A static site in `site/` (no build step). `npm run build:cf` copies `site/` to `out/`, which the lab serves.

`index.html` holds the page and styles, `app.js` the scrolling and configurator, `watch3d.js` the 3D watch, drawn in code with three.js. Ordering is a demo and is not connected to payment.

## Run locally

`npm run dev`, or any static server pointed at `site/`.
