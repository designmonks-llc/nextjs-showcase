# Heatline

Clickable prototype: cameras and patrol robots in switch centers flag issues, an engineer approves, a ticket goes
to the right team. Everything is sample data, held in memory (`src/store/console.ts`); a reload resets the demo.

Ported from Vite to Next.js (devmonks-co/heatline). The console and hero pages render in the browser only
(`src/app/client-only.tsx`), as they did in Vite.

```bash
npm install
npm run dev        # http://localhost:3000 -> /app
npm run build:cf   # static site in out/
```
