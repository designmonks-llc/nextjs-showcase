# Dueline

A clickable prototype of Dueline, a Design Monks concept: AI-assisted follow-ups on overdue client payments
for small studios. Software counts the money, the AI reads the conversation, and a person approves every
message. The records are checked again in the second before an email is sent.

Everything in the prototype is fictional sample data, and the AI responses are scripted. Nothing is sent.

- Live: https://dm-lab.pages.dev/projects/dueline/
- Preview (`dev` branch): https://dev.dm-lab.pages.dev/projects/dueline/

## Structure

The whole prototype is one file, `site/index.html` (HTML, CSS and vanilla JavaScript, no build step), plus
`site/favicon.svg`. `npm run build:cf` copies `site/` to `out/`, which Cloudflare serves as static assets.

## Run locally

Open `site/index.html` in a browser, or `npm run dev` for a local server.

## Deep links

`/#atlas`, `/#beacon`, `/#cedar` and the other client ids open a case directly. "Demo controls" (bottom left)
open any of the sample cases and simulate what can change while an email is being sent: a client paying or
replying, or accounting going offline.
