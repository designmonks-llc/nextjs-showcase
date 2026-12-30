# Halden Depot

A concept fashion store. Scroll through a dark 3D warehouse with seven lit podiums, one per category, open a page-turning catalogue and check out with an optional CEO delivery. Concept by Design Monks with a fictional brand.

- Live: https://lab.designmonks.co/projects/halden-depot/
- Preview (`dev` branch): https://dev.dm-lab.pages.dev/projects/halden-depot/

## Structure

A static site in `site/` (no build step). `npm run build:cf` copies `site/` to `out/`, which the lab serves.

Three pages: `index.html` (the 3D warehouse), `catalogue.html` and `checkout.html`. Shared code and styles are in `assets/`. The checkout is a demo: it takes no payment and sends no order.

## 3D model credits

The shoe is [Materials Variants Shoe](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe) and the watch is [Chronograph Watch](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ChronographWatch), both from Khronos glTF Sample Assets under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Both were converted and resized for the web. The licence does not cover the logos in their textures (Khronos, DGG): replace those before any commercial use.

## Run locally

`npm run dev`, or any static server pointed at `site/`.
