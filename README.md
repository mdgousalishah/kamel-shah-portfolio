# Kamel Shah Portfolio

Responsive, motion-rich portfolio built with React, TypeScript, Vite, and Three.js. The site includes project case studies, a cinematic scroll experience, an accessible mobile menu, and a portfolio assistant.

## Run locally

1. Install packages with `npm install`.
2. Copy `.env.example` to `.env`.
3. Add a Google Gemini API key to `GEMINI_API_KEY` in `.env` to enable conversational AI. The key stays on the Node server and is never included in browser assets. Without a key, the assistant uses its built-in portfolio answers.
4. Start the Vite development server with `npm run dev`.

## Production

Build the site and server with `npm run build`, then run `npm start`. The Express server serves the built site and the `/api/chat` endpoint. Deploy it to a Node.js host and set `GEMINI_API_KEY` as a server environment secret; do not put it in a `VITE_` variable.

`npm run preview` serves the Vite production preview and includes the same assistant API middleware. For production hosting, use `npm start` so the site and API run together.

## WhatsApp booking bot

`/work/whatsapp-bot` is a case study with a live demo of a WhatsApp appointment-booking bot. The booking engine in `src/features/whatsapp-bot/` runs the demo in the browser and the real bot in the Vercel function `api/whatsapp.ts`.

- The demo needs no setup; nothing is sent to WhatsApp.
- To connect a real number, set `KAPSO_API_KEY`, `KAPSO_WEBHOOK_SECRET` and `KAPSO_PHONE_NUMBER_ID` in Vercel (see `.env.example`) and point a Kapso phone-number webhook (`whatsapp.message.received`, payload v2) at `https://<your-domain>/api/whatsapp`. `GET /api/whatsapp` reports whether it is configured.
- Bookings are kept in memory, which suits the demo. A client deployment should store them in a database or Google Calendar.
- Run the bot's tests with `npm run test:bot`.

## Checks before a release

- `npm run check` — TypeScript, unit and API tests, and the production build.
- `npm run test:e2e` — opens every page in a real browser at desktop and phone size, and tries the contact form, assistant, light mode and command menu (run `npm run build` first; the first time, also `npx playwright install chromium`). No real email or AI request is sent.
- GitHub runs both on every push (`.github/workflows/ci.yml`).
- In Claude Code, `/release-review` reviews the changes, runs these checks and reports what it found.

## Project links

Project demos and repositories are maintained in `src/data/projects.ts`. Only confirmed project-specific repositories are labeled as repositories; profile links are identified as GitHub profiles.
