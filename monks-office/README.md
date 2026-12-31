# Monks Office

A first-person 3D office where the studio team are AI agents, plus a dashboard that maps every team, person and task as a glowing network. The light and dark switch burns one theme away to reveal the other. Concept by Design Monks.

- Live: https://lab.designmonks.co/projects/monks-office/
- Preview (`dev` branch): https://dev.dm-lab.pages.dev/projects/monks-office/

## Structure

A static site in `site/` (no build step). `npm run build:cf` copies `site/` to `out/`, which the lab serves.

`index.html` and `style.css` are the page, `game.js` and `world.js` the 3D office, `people.js`, `people/` and `faces/` the characters, `studio.js` and `office.js` the agents, tasks and meetings, `dash.js`, `dash.css` and `burn.js` the dashboard and theme burn, `data.js` the team and sample plan.

## What works here

This is a front-end showcase copy. Walking the office, the dashboard and the theme burn work. The agents run on Claude, which a static site cannot reach, so they do not produce work here and nothing is saved. Names, projects and tasks are placeholders.

Characters: [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) avatars, MIT licence.

## Run locally

`npm run dev`, or any static server pointed at `site/`.
