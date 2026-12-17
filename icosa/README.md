# Icosa

Landing page concept for Icosa, an AI operating layer that reads every tool a company runs and turns requests
into finished work, with a person approving each step. One live 3D Core carries the story down the page, from
scattered points to a polished solid.

- Lab: https://lab.designmonks.co/projects/icosa/
- Vercel: https://dm-icosa.vercel.app

## Structure

A static site in `site/` (HTML, CSS and JavaScript, no build step). three.js, Lenis and Lucide load from CDNs.
Landscape screens use a fixed 1440 × 900 stage scaled to fit; portrait screens (phones, portrait tablets) use a
narrow stage with each element's place in its `data-m` attribute.

## Run locally

`npm run dev`, or any static server pointed at `site/`. Add `?skip` to the URL to skip the intro.

Concept work by Design Monks R&D. Brand names, numbers and people are placeholders.
