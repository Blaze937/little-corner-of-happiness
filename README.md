# A Little Sunshine for You — Comfort Café Website

A five-page, responsive friendship website with a multi-step builder (`create.html`) and a Vercel Serverless + Redis/KV backend for short shareable links (`index.html?id=...`).

## Pages

1. `create.html` — multi-step builder form for the sender to personalise all text and generate a short shareable link
2. `index.html` — welcome page with an animated envelope
3. `letter.html` — a comforting letter and rotating shared memories
4. `flowers.html` — three clickable bouquets, each with a hidden note
5. `cafe.html` — clickable comfort food menu and a random chef's special
6. `happy-place.html` — a note jar, rotating reminders, and a closing message

## Short-link backend (Vercel + Redis / KV)

- `api/save.js` (`POST /api/save`) — saves the personalised config diff under a 7-character ID and returns `{ id }`.
- `api/load.js` (`GET /api/load?id=...`) — fetches the saved config by ID.
- If the API is unavailable (e.g. opened locally via `file://`), the builder automatically falls back to a self-contained `#hash` URL.

### Deploy to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket and import it into **Vercel**.
2. In your Vercel project, go to **Storage** (or **Marketplace**) and connect **Upstash Redis** / **Vercel KV** so `KV_REST_API_URL` & `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN`) are added to your environment variables.
3. Deploy — `create.html` will now generate short `index.html?id=<7-char-id>` links.

## Structure

- `api/save.js`, `api/load.js` — Vercel Serverless endpoints (zero external npm dependencies)
- `vercel.json`, `package.json` — Vercel configuration
- `create.html` + `js/create.js` — multi-step personalisation form and link generator
- `index.html`, `letter.html`, `flowers.html`, `cafe.html`, `happy-place.html` — recipient pages
- `css/style.css` — palette, layout, responsive breakpoints, doodles, animations, and form styles
- `js/script.js` — `?id=` / `#hash` / `sessionStorage` config loading, deep merge with defaults, and all page interactions
