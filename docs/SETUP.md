# Setting up on a new computer

How to get the project from GitHub and run the whole site (website + admin) on your own computer. It takes about 5 minutes. You don't need a Cloudflare account for this: the database and image storage run locally.

To put the site online instead, see [DEPLOY.md](DEPLOY.md).

---

## What you need

| What | How to check | Get it |
| --- | --- | --- |
| **Node.js 22 or newer** | `node -v` | <https://nodejs.org> (choose the LTS version) |
| **Git** | `git --version` | <https://git-scm.com> (already on most Macs) |
| **Access to the repo** | You can open <https://github.com/Chanakya108/form-collector> | Ask the owner to add your GitHub account under **Settings → Collaborators** |

## Steps

### 1. Get the code

```bash
git clone https://github.com/Chanakya108/form-collector.git
cd form-collector
```

(With SSH set up, `git clone git@github.com:Chanakya108/form-collector.git` works too. With the GitHub CLI: `gh repo clone Chanakya108/form-collector`.)

### 2. Install

```bash
npm install
```

Warnings are fine. A note about blocked *install scripts* is fine too: nothing needs them.

### 3. Set up (one time)

```bash
npm run setup
```

This does three things:

- checks your Node.js version
- creates **`.dev.vars`**, your local settings, from `.dev.vars.example`, with a random session secret
- creates the local database tables

✅ It ends with **"Setup done."**

### 4. (Optional) Add sample content

```bash
npm run db:sample
```

This adds 3 example events, 3 launches and an example WhatsApp group link, so every part of the site has something to show. Delete them from the admin area whenever you like. It only fills empty tables, so running it twice changes nothing. It only ever touches your local copy, never the live site.

### 5. Start the site

```bash
npm run dev
```

Open:

- **Website:** <http://localhost:5173>
- **Admin:** <http://localhost:5173/admin>. The password is `admin123`, set in `.dev.vars`.

Stop it with **Ctrl + C**. Next time, only `npm run dev` is needed.

---

## Your local settings: `.dev.vars`

| Setting | What it is |
| --- | --- |
| `ADMIN_PASSWORD` | Password for `/admin` on your computer. Default `admin123`; change it to anything. |
| `SESSION_SECRET` | Random text that signs the admin login. `npm run setup` fills it in. |

`.dev.vars` is ignored by git, so it never gets pushed. After changing it, stop `npm run dev` and start it again.

The live site does **not** use this file. Its password is set on Cloudflare (see [DEPLOY.md, step 8](DEPLOY.md#step-8-set-the-admin-password)).

## Where local data lives

Registrations, events, uploaded photos and so on are stored in the **`.wrangler/`** folder in the project. It is ignored by git and is separate from the live site.

**To start fresh** (this deletes all local registrations, events and images):

```bash
npm run db:reset:local
```

---

## Try everything

1. Open the website and switch **English / ಕನ್ನಡ** at the top right.
2. Fill the registration form. On success you see the group button and QR code.
3. Register again with the **same mobile number**: it updates the entry instead of adding a second one.
4. In the admin, open **Registrations**: filter by district or taluka, then **Export to Excel (CSV)**.
5. In **Events & launches**, add an event with a photo and turn on **Feature on homepage**. Then check the website.
6. In **Group link & QR**, change the link or switch to Telegram, publish, and register again to see the change.
7. Make the browser window narrow (or use your phone, see below) to check the mobile layout.

**To open it on your phone:** start with `npm run dev -- --host`. Vite prints a *Network* address like `http://192.168.1.20:5173`. Open that on a phone on the same Wi-Fi.

---

## Common problems

| Problem | Fix |
| --- | --- |
| `npm run setup` says Node.js 22 is needed | Install the current LTS from <https://nodejs.org>, open a new terminal, and run it again. |
| **"Port 5173 is in use"** or *"Found another Vite dev process"* | The site is already running in another terminal. Use that one, or stop it with Ctrl + C first. |
| Admin login says **"Something went wrong"** | `.dev.vars` is missing. Run `npm run setup`, then restart `npm run dev`. |
| Admin login says **"Wrong password"** | Check `ADMIN_PASSWORD` in `.dev.vars`. Restart `npm run dev` after changing it. |
| Registering says **"Something went wrong"** | The local tables are missing. Run `npm run db:migrate:local`. |
| Website text is in a plain font | The fonts load from Google Fonts, so connect to the internet. Everything else works offline. |
| Something is odd after pulling new code | Run `npm install`, then `npm run db:migrate:local`, then `npm run dev`. |

## Getting updates later

```bash
git pull
npm install
npm run db:migrate:local
npm run dev
```

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run setup` | One-time setup (safe to run again) |
| `npm run dev` | Run the site locally |
| `npm run db:sample` | Add example content locally |
| `npm run db:reset:local` | Wipe local data and start fresh |
| `npm run build` | Check that everything compiles (typecheck + production build) |
