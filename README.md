# Design Monks showcase projects

Every top-level folder is a project. All of them are published together in **the lab**, one site with a home page of
all the projects, each at `/projects/<folder>/`:

- **`dev`** → preview at `https://dev.dm-lab.pages.dev`. Push here first.
- **`main`** → live at `https://lab.designmonks.co` (also `https://dm-lab.pages.dev`). Open a pull request from `dev` into `main` when the preview
  looks right. `main` takes nothing else.

The lab is hidden from search engines on purpose.

## New here? Use your coding agent

Open this folder in your AI coding agent (Claude Code, Codex, Cursor, …) and say what you want, e.g. "make a new
project called acme-landing from the starter". The instructions for agents are in `CLAUDE.md` (`AGENTS.md` points
there): the whole flow and the rules, so you don't need to learn them first.

## Start a new project

1. Copy `starter/` to a new folder, e.g. `acme-landing/` (lowercase letters, digits and dashes: it becomes the
   URL).
2. In `acme-landing/package.json` and `acme-landing/wrangler.jsonc`, change `name` to `dm-acme-landing`.
3. `cd acme-landing && npm install && npm run dev`, then build the site.
4. Check it in the lab (below). That also adds the project to the table at the end of this file: commit
   `README.md` with it.
5. Commit, `git pull`, then push to `dev`. The Actions tab shows the check, then the preview at
   `https://dev.dm-lab.pages.dev/projects/<folder>/`.
6. When the preview looks right, open a pull request from `dev` into `main` on GitHub.
7. Merge it once its checks are green. The live lab updates about 10 minutes later.

Check before pushing:

```bash
cd lab && npm install && npm run build -- acme-landing && npm run check -- acme-landing
```

## When the check fails

The site works at `/` but breaks under `/projects/<folder>/`, almost always because of a path that starts with
`/`. Open the failed run (Actions → Lab → the run → Summary), copy the "Fix it" message for your project, and
paste it into your coding agent in this repo.

The rules behind it, and everything else (the card's title and picture, hiding a project, limits): `CLAUDE.md`.

## Projects

<!-- lab:projects:start -->

Written by `lab/build.mjs`: don't edit by hand. `By` is whoever added the folder (from git).

| Project | Title | By | Lab |
|---|---|---|---|
| [`ai-aggregator`](ai-aggregator/) | Zotur, an AI Aggregator Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/ai-aggregator/](https://lab.designmonks.co/projects/ai-aggregator/) |
| [`ai-consulting-services`](ai-consulting-services/) | Curelytics, an AI Consulting Services Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/ai-consulting-services/](https://lab.designmonks.co/projects/ai-consulting-services/) |
| [`ai-image-generator`](ai-image-generator/) | Imegen, an AI Image Generator Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/ai-image-generator/](https://lab.designmonks.co/projects/ai-image-generator/) |
| [`ai-landing-page`](ai-landing-page/) | NeuroNest, an AI Platform Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/ai-landing-page/](https://lab.designmonks.co/projects/ai-landing-page/) |
| [`aike`](aike/) | Aike, an Electric Scooter Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/aike/](https://lab.designmonks.co/projects/aike/) |
| [`airborne`](airborne/) | Airborne — Cloud Drift running shoes | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/airborne/](https://lab.designmonks.co/projects/airborne/) |
| [`below`](below/) | Below, the freediving institute | [@Saif-UI-Core](https://github.com/Saif-UI-Core) | [lab/projects/below/](https://lab.designmonks.co/projects/below/) |
| [`besound-speaker`](besound-speaker/) | BeSound Balance, a Smart Speaker Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/besound-speaker/](https://lab.designmonks.co/projects/besound-speaker/) |
| [`cairn`](cairn/) | Cairn Motors Concept | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/cairn/](https://lab.designmonks.co/projects/cairn/) |
| [`cirrus`](cirrus/) | Cirrus — see your subscription revenue from above | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/cirrus/](https://lab.designmonks.co/projects/cirrus/) |
| [`corevia`](corevia/) | Corevia — AI for modern healthcare | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/corevia/](https://lab.designmonks.co/projects/corevia/) |
| [`cosmetic-brand-rebranding`](cosmetic-brand-rebranding/) | Beauty Monk, a Natural Cosmetic Brand Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/cosmetic-brand-rebranding/](https://lab.designmonks.co/projects/cosmetic-brand-rebranding/) |
| [`crm-dashboard-lead-manager`](crm-dashboard-lead-manager/) | Onleads, a CRM and Lead Manager Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/crm-dashboard-lead-manager/](https://lab.designmonks.co/projects/crm-dashboard-lead-manager/) |
| [`dentra-dental-motion`](dentra-dental-motion/) | Dentra – Dental AI Agent Dashboard Motion | designmonks | [claude.ai](https://claude.ai/artifact/LX8KgETVv1KrXcS2xXtAGZ) |
| [`digital-agency`](digital-agency/) | Zylo, a Digital Agency Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/digital-agency/](https://lab.designmonks.co/projects/digital-agency/) |
| [`dm-bytes`](dm-bytes/) | DM Bytes · The daily paper from Monks News | [@atiq31416](https://github.com/atiq31416) | [lab/projects/dm-bytes/](https://lab.designmonks.co/projects/dm-bytes/) |
| [`dueline`](dueline/) | Dueline Prototype | [@UX-hridoy](https://github.com/UX-hridoy) | [lab/projects/dueline/](https://lab.designmonks.co/projects/dueline/) |
| [`event-planning-agency`](event-planning-agency/) | Innovibe, an Event Planning Agency Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/event-planning-agency/](https://lab.designmonks.co/projects/event-planning-agency/) |
| [`eyewear-store`](eyewear-store/) | Eytra, an Eyewear Store Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/eyewear-store/](https://lab.designmonks.co/projects/eyewear-store/) |
| [`fairhollow`](fairhollow/) | Fairhollow — Private Golf Estate | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/fairhollow/](https://lab.designmonks.co/projects/fairhollow/) |
| [`fee-beauty-store`](fee-beauty-store/) | Fee. Botanéa Skincare, an Online Beauty Store Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/fee-beauty-store/](https://lab.designmonks.co/projects/fee-beauty-store/) |
| [`furniture-website`](furniture-website/) | Ekoa, a Furniture Website Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/furniture-website/](https://lab.designmonks.co/projects/furniture-website/) |
| [`halden-depot`](halden-depot/) | Halden Depot | [@asifdesignmonks](https://github.com/asifdesignmonks) | [lab/projects/halden-depot/](https://lab.designmonks.co/projects/halden-depot/) |
| [`heatline`](heatline/) | Heatline | [@adar2378](https://github.com/adar2378) | [lab/projects/heatline/](https://lab.designmonks.co/projects/heatline/) |
| [`horae-perfume`](horae-perfume/) | Horae Perfume House | [@asifdesignmonks](https://github.com/asifdesignmonks) | [lab/projects/horae-perfume/](https://lab.designmonks.co/projects/horae-perfume/) |
| [`icosa`](icosa/) | Icosa — The operating layer for your company | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/icosa/](https://lab.designmonks.co/projects/icosa/) |
| [`image-generation-workflow-motion`](image-generation-workflow-motion/) | Image Generation Workflow — Motion | designmonks | [claude.ai](https://claude.ai/artifact/8Z1nNvEQagMk58PwPRBY23) |
| [`interior-design`](interior-design/) | Château Élise, an Interior Design Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/interior-design/](https://lab.designmonks.co/projects/interior-design/) |
| [`kairo`](kairo/) | Kairo — Your body speaks. Kairo translates. | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/kairo/](https://lab.designmonks.co/projects/kairo/) |
| [`lode`](lode/) | Lode — Autonomous trucks for every road on earth | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/lode/](https://lab.designmonks.co/projects/lode/) |
| [`marvaux-mx40`](marvaux-mx40/) | Marvaux MX 40 | [@asifdesignmonks](https://github.com/asifdesignmonks) | [lab/projects/marvaux-mx40/](https://lab.designmonks.co/projects/marvaux-mx40/) |
| [`mental-health-tool`](mental-health-tool/) | Neuro Pulse, a Mental Health Self-Assessment Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/mental-health-tool/](https://lab.designmonks.co/projects/mental-health-tool/) |
| [`monks-news-daily`](monks-news-daily/) | Monks News | [@ahp-011](https://github.com/ahp-011) | [monks-news.vercel.app](https://monks-news.vercel.app/) |
| [`monks-office`](monks-office/) | Monks Office | [@asifdesignmonks](https://github.com/asifdesignmonks) | [lab/projects/monks-office/](https://lab.designmonks.co/projects/monks-office/) |
| [`monkspay-fintech`](monkspay-fintech/) | Monks Pay, a Fintech Payment App Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/monkspay-fintech/](https://lab.designmonks.co/projects/monkspay-fintech/) |
| [`morrow`](morrow/) | Morrow — Testosterone care that rises with you | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/morrow/](https://lab.designmonks.co/projects/morrow/) |
| [`murmur`](murmur/) | Murmur — Arrange the sounds around you | [@adar2378](https://github.com/adar2378) | [lab/projects/murmur/](https://lab.designmonks.co/projects/murmur/) |
| [`navix-smart-home-motion`](navix-smart-home-motion/) | Navix — Smart Home Motion | designmonks | [claude.ai](https://claude.ai/artifact/V8x7SYPFPVHCNsX7Rkfxum) |
| [`nbr-redesign`](nbr-redesign/) | জাতীয় রাজস্ব বোর্ড | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/nbr-redesign/](https://lab.designmonks.co/projects/nbr-redesign/) |
| [`northline`](northline/) | Northline Homepage v5 | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/northline/](https://lab.designmonks.co/projects/northline/) |
| [`obscura`](obscura/) | OBSCURA Pictures — Film & Commercial Production | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/obscura/](https://lab.designmonks.co/projects/obscura/) |
| [`oclea`](oclea/) | Oclea | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/oclea/](https://lab.designmonks.co/projects/oclea/) |
| [`ordexa-order-motion`](ordexa-order-motion/) | Ordexa Order Motion | designmonks | [claude.ai](https://claude.ai/artifact/EzgFJFTKGaCXzX1ThcPAvZ) |
| [`orrbit-email-marketing-motion`](orrbit-email-marketing-motion/) | Orrbit — Email Marketing Dashboard Motion | designmonks | [claude.ai](https://claude.ai/artifact/9v1eArBkq5wh7fGR5xw4nG) |
| [`orvane`](orvane/) | Orvane Scout | [@UX-hridoy](https://github.com/UX-hridoy) | [lab/projects/orvane/](https://lab.designmonks.co/projects/orvane/) |
| [`ossia`](ossia/) | Ossia — Jewels for the Wrist and the Hand | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/ossia/](https://lab.designmonks.co/projects/ossia/) |
| [`paceform`](paceform/) | Paceform · The AI coach that reads your body | [@hafij-designmonks](https://github.com/hafij-designmonks) | [lab/projects/paceform/](https://lab.designmonks.co/projects/paceform/) |
| [`real-estate-agency`](real-estate-agency/) | Homora, a Nature Real Estate Agency Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/real-estate-agency/](https://lab.designmonks.co/projects/real-estate-agency/) |
| [`real-estate-crm-lead-management`](real-estate-crm-lead-management/) | NestCRM, a Real Estate CRM and Lead Management Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/real-estate-crm-lead-management/](https://lab.designmonks.co/projects/real-estate-crm-lead-management/) |
| [`revme-google-reviews`](revme-google-reviews/) | Revme, a Google Reviews Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/revme-google-reviews/](https://lab.designmonks.co/projects/revme-google-reviews/) |
| [`saas-hr`](saas-hr/) | Monks HR, a Payroll and HR Software Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/saas-hr/](https://lab.designmonks.co/projects/saas-hr/) |
| [`saas-product`](saas-product/) | MailMind, an AI Email Assistant Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/saas-product/](https://lab.designmonks.co/projects/saas-product/) |
| [`seatline`](seatline/) | Seatline seat booking | [@asifdesignmonks](https://github.com/asifdesignmonks) | [lab/projects/seatline/](https://lab.designmonks.co/projects/seatline/) |
| [`solar-energy-solutions`](solar-energy-solutions/) | Solynt, a Solar Energy Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/solar-energy-solutions/](https://lab.designmonks.co/projects/solar-energy-solutions/) |
| [`sports-tournament`](sports-tournament/) | Bracket, a Sports Tournament Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/sports-tournament/](https://lab.designmonks.co/projects/sports-tournament/) |
| [`stride-fitness-motion`](stride-fitness-motion/) | Stride Fitness Dashboard Motion | designmonks | [claude.ai](https://claude.ai/artifact/4W5htWWZWyvdagKtTNemEn) |
| [`talkie`](talkie/) | Talkie — Conversational AI Agent Builder | Atiqur Rahaman | [lab/projects/talkie/](https://lab.designmonks.co/projects/talkie/) |
| [`thikana`](thikana/) | Thikana Case Study · An AI home agent for families in Dhaka | [@atiq31416](https://github.com/atiq31416) | [lab/projects/thikana/](https://lab.designmonks.co/projects/thikana/) |
| [`tourism-experiences`](tourism-experiences/) | EchoWay, a Tourism Experiences Landing Page Concept | [@atiq31416](https://github.com/atiq31416) | [lab/projects/tourism-experiences/](https://lab.designmonks.co/projects/tourism-experiences/) |
| [`web3-crypto-swap-motion`](web3-crypto-swap-motion/) | Web3 Crypto Dashboard – Swap Motion | designmonks | [claude.ai](https://claude.ai/artifact/CG2BFXiuXgfYREJYUvxK9D) |
| [`wedding-invite`](wedding-invite/) | DesignMonks & DevMonks | [@asifdesignmonks](https://github.com/asifdesignmonks) | [lab/projects/wedding-invite/](https://lab.designmonks.co/projects/wedding-invite/) |
<!-- lab:projects:end -->
