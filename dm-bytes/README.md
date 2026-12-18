# DM Bytes

The daily paper from [Monks News](https://monks-news.vercel.app/), shown in the lab at `/projects/dm-bytes/`.
Monks News writes and publishes a new edition every morning; this folder holds no paper of its own.

## How it stays current

- `npm run build:cf` (`build.mjs`) fetches today's paper from https://monks-news.vercel.app/paper/ with its
  stylesheet and icon, and writes it to `out/`. The page's title is fixed (the cover still shows the issue and
  date), so the lab's README table doesn't change every day.
- The lab rebuilds every morning on a schedule (`schedule` in `../.github/workflows/lab.yml`), so the live copy
  follows the paper without anyone pushing.
- If Monks News can't be reached during a build, `snapshot/` (a committed copy of one edition) is used instead,
  so the lab still builds. Refresh it with `npm run snapshot` and commit it.

## Run locally

`npm run dev` fetches today's paper and serves it.

The paper and its design are by Monks News.
