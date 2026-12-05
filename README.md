# Xavi AI Tech — Community Website

A one-page community website plus a private admin area.

- **Visitors** register (name, mobile, email, address, optional photo), then get the WhatsApp/Telegram group link and QR straight away. They also see upcoming events and new launches (books, magazines, articles). The site has an English / ಕನ್ನಡ switch.
- **The admin** (one password) sees and exports registrations, filtered by state / district / taluka, and controls everything on the homepage: events, launches and the group link & QR.

- **Set up on a new computer:** [docs/SETUP.md](docs/SETUP.md), clone and run locally in 5 minutes.
- **Put it online:** [docs/DEPLOY.md](docs/DEPLOY.md), step by step for whoever hosts it.
- **How to use it:** [docs/FEATURES.md](docs/FEATURES.md), everything visitors and the admin can do.

---

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer. Full steps and troubleshooting: **[docs/SETUP.md](docs/SETUP.md)**.

```bash
git clone https://github.com/Chanakya108/form-collector.git
cd form-collector
npm install
npm run setup        # creates .dev.vars + the local database
npm run db:sample    # optional: example events, launches and group link
npm run dev
```

Open:
- Website: <http://localhost:5173>
- Admin: <http://localhost:5173/admin> (password `admin123`, set in `.dev.vars`)

Everything runs locally: the database and uploaded images are stored in the `.wrangler/` folder. `npm run db:reset:local` wipes them and starts fresh.

## Where to change things

| What | File |
| --- | --- |
| Footer contact details and social links | `src/app/site-config.ts` |
| Website wording, in English and Kannada | `src/app/i18n.tsx` |
| Colours, fonts, layout | `src/app/styles.css` |
| Logo | `src/app/components/Logo.tsx` and `public/favicon.svg` |
| State → District → Taluka lists | `public/geo/` (refresh with `npm run geo`) |

Events, launches and the group link are **not** in the code. The admin manages them at `/admin`.

## How it's built

- **Cloudflare Workers** run everything: the website (static files) and the API under `/api`.
- **D1** (SQLite) stores registrations, events, launches and the group settings. The schema is in `migrations/`.
- **R2** stores images. Event images, covers and the QR are public. Visitors' photos are only viewable by a logged-in admin.
- **React + Vite** for the pages and **Hono** for the API.

```
src/app/        React website + admin pages
src/worker/     API (index.ts = routes, auth.ts = admin login, content.ts = events/launches, files.ts = images)
src/shared/     types used by both
migrations/     database tables
public/geo/     India states → districts → talukas (from the Government's Local Government Directory)
scripts/        build-geo.mjs, which regenerates public/geo
```

### Behaviour worth knowing

The full list is in [docs/FEATURES.md](docs/FEATURES.md). The main points:


- **Same mobile number registers again:** the existing entry is updated, so there are no duplicates.
- **Events** disappear from the public site by themselves the day after their date (India time). The admin still sees them, marked "Date passed", and can delete them.
- **Featured event / Spotlight launch:** only one of each. If none is chosen, the soonest event or newest launch gets the big card.
- **Photos** are shrunk in the browser before upload, so big phone photos work on slow connections.
- **Changing `ADMIN_PASSWORD`** (or `SESSION_SECRET`) logs out every admin session.
- **Group link:** visitors only see it after registering. It isn't anywhere else on the public page.
- **Address lists** come from the Local Government Directory, Government of India (Government Open Data License – India). The copy in `public/geo` was taken on 5 Dec 2026. Run `npm run geo` to refresh it.

### Useful commands

| Command | What it does |
| --- | --- |
| `npm run setup` | One-time setup after cloning (.dev.vars + local database) |
| `npm run dev` | Run locally |
| `npm run db:sample` | Add example content to the local database |
| `npm run db:reset:local` | Wipe local data and start fresh |
| `npm run build` | Typecheck + production build |
| `npm run deploy` | Build and publish to Cloudflare (see docs/DEPLOY.md) |
| `npm run db:migrate:local` / `:remote` | Apply database migrations |
| `npm run geo` | Re-download the India address lists |
| `npm run cf-typegen` | Regenerate `worker-configuration.d.ts` after changing `wrangler.jsonc` |
