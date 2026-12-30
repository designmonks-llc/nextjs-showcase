# Seatline

A premium ticketing concept for cinema halls and concerts in Dhaka. Scroll through a rendered hall, pick a show, sit in any seat in live 3D to check the view, add extras and get a sample QR ticket. Concept by Design Monks.

- Live: https://lab.designmonks.co/projects/seatline/
- Preview (`dev` branch): https://dev.dm-lab.pages.dev/projects/seatline/

## Structure

A static site in `site/` (no build step). `npm run build:cf` copies `site/` to `out/`, which the lab serves.

`index.html` is the page, `site.js` the scroll fly-through (141 frames in `img/fly/`), `scene.js` and `seats.js` the 3D halls and seat picker, `app.js` the booking flow, `art.js` the images. Films, acts, times and availability are invented, and no money moves. It is not connected to any cinema, venue or payment company.

## Run locally

`npm run dev`, or any static server pointed at `site/`.
