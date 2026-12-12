# Baseline Estimator

Paste a client brief and get the services to offer, the matching Design Monks packages, a phased timeline and a
baseline price.

Live version: https://claude.ai/artifact/62unLbRanHCVbDe6Cs1upX

## Not a Cloudflare project

This folder has no `wrangler.jsonc` on purpose, so CI never deploys it. The page runs as a claude.ai artifact:
it reads the service sheet through the viewer's Google Sheets connector and asks Claude to read the brief.
Opened anywhere else (a Worker, a local file) both are unavailable. The page still loads and shows a notice, and
the Catalogue tab accepts pasted sheet rows, but it cannot estimate a brief.

`index.html` is the source of the live artifact. To change the tool, edit it and republish it to the artifact
URL above from Claude Code.

## Where the numbers come from

- **Hours:** the service sheet (Service, Component, Low / Mid / High hours, Set Custom Price, Micro-Service).
  Cells such as "5 Mins", "7.5 Hrs", "1 hour", "40+" and "Hrs/month" are read as hours. A component whose only
  hours sit on its first row is one estimate for the whole component, counted once. Rows without hours fall
  back to a benchmark from Claude, marked "Benchmark" in the scope table.
- **Packages:** the services listed on Dribbble, at their listed prices:
  [Design Monks Branding](https://dribbble.com/designmonksbranding/services) (starting prices, shown as "From")
  and [Design Monks](https://dribbble.com/design_monks/services) (fixed prices). They are in the `PACKAGES`
  list in `index.html`.

## How the price is worked out

1. Matched packages at their listed price.
2. Plus work no package covers: hours × hourly rate, plus project management, revisions and contingency.
   A sheet row with a custom price uses that price per unit instead.
3. Equals the list price. The discount comes off last.

Services a package covers are never charged by the hour. Unticking a package removes the services only it
covered. Removing or reducing anything never raises the total; this was checked with randomized tests against
an independent calculation (800+ changes, no mismatches).

Rates, overheads and the discount are set under "Rates & assumptions" and are saved in each viewer's browser.
