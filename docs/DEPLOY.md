# Deploying the Xavi AI Tech website

This guide puts the site online on **Cloudflare** and connects the domain. It takes about 20 minutes. Do the steps in order. Each step says what you should see when it worked.

The site runs on:

- **Cloudflare Workers**: the website and its API
- **D1**: the database (registrations, events, launches, group link)
- **R2**: image storage (photos, event images, covers, QR)

The free plan covers a site of this size: 100,000 visits a day, 5 GB of database and 10 GB of images.

---

## Before you start

You need:

| What | Notes |
| --- | --- |
| A computer with **Node.js 22 or newer** | Check with `node -v`. Install from <https://nodejs.org> if needed. |
| A **Cloudflare account** | Sign up free at <https://dash.cloudflare.com/sign-up>. Use the Xavi AI Tech email, not a personal one, so the owner can always get in. |
| The **domain** | Only needed for step 10. It can be bought anywhere (GoDaddy, Hostinger, Namecheap…). |
| A **card** | Cloudflare asks for one to turn on R2 image storage. You are not charged within the free allowance. |

---

## Step 1: Turn on R2 storage (one time)

1. Log in to <https://dash.cloudflare.com>.
2. In the left menu, open **Storage & databases → R2 Object Storage**.
3. Click **Purchase R2 Plan** (or **Enable R2**), add the card and confirm. The free tier is included.

✅ **Success:** the R2 page shows an empty list of buckets.

## Step 2: Get the code and install

Open a terminal in the project folder (the one that contains `package.json`):

```bash
npm install
```

✅ **Success:** it finishes without errors. Warnings are fine.

## Step 3: Log Wrangler in to Cloudflare

Wrangler is Cloudflare's command-line tool. It was installed in step 2.

```bash
npx wrangler login
```

A browser window opens. Log in and click **Allow**.

✅ **Success:** check you are on the right account:

```bash
npx wrangler whoami
```

It shows the Cloudflare account's email and name.

## Step 4: Create the database

```bash
npx wrangler d1 create xavi-db --location apac
```

(`apac` keeps the data in Asia–Pacific, close to India.)

It prints something like:

```
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "xavi-db",
    "database_id": "1a2b3c4d-1234-5678-9abc-0123456789ab"
  }
]
```

If Wrangler asks *"Would you like Wrangler to add it on your behalf?"*, answer **No**: the entry already exists and only needs the id.

Open **`wrangler.jsonc`** and add the `database_id` line you got, so the entry looks like this (keep `migrations_dir`):

```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "xavi-db",
    "database_id": "1a2b3c4d-1234-5678-9abc-0123456789ab",
    "migrations_dir": "migrations"
  }
],
```

✅ **Success:** `npx wrangler d1 list` shows `xavi-db`.

> The id is not a secret. It is fine to commit `wrangler.jsonc` with it.

## Step 5: Create the image bucket

```bash
npx wrangler r2 bucket create xavi-files
```

✅ **Success:** `Created bucket 'xavi-files'`. Nothing to paste: the name is already in `wrangler.jsonc`.

## Step 6: Create the database tables

```bash
npm run db:migrate:remote
```

Type `y` if it asks to confirm.

✅ **Success:** a table showing `0001_init.sql` with status ✅.

## Step 7: Publish the site

```bash
npm run deploy
```

The first time, Wrangler may ask you to pick a **workers.dev subdomain** (for example `xaviaitech`). Pick any free name.

✅ **Success:** the last lines show the site address:

```
https://xavi-community.<your-subdomain>.workers.dev
```

## Step 8: Set the admin password

Two secrets are needed. They are stored encrypted at Cloudflare and are never in the code.

```bash
npx wrangler secret put ADMIN_PASSWORD
```

Type the password the admin will use when asked. Use **at least 12 characters**, because `/admin` is public.

```bash
npx wrangler secret put SESSION_SECRET
```

Paste a long random string when asked. To make one:

```bash
openssl rand -hex 32
```

✅ **Success:** each command prints `✨ Success! Uploaded secret ...`. Secrets work straight away, so there is no need to deploy again.

## Step 9: Check everything works

Open the `workers.dev` address from step 7.

1. **Website:** the page loads. Pick a state, and the district and taluka lists fill in.
2. **Admin:** open `/admin` (for example `https://xavi-community.<subdomain>.workers.dev/admin`) and log in with the step 8 password.
3. **Group link:** in **Group link & QR**, paste the real WhatsApp or Telegram invite link and click **Publish to website**.
4. **Registration:** on the website, fill the form with a real mobile number and submit. You should see the success message, the join button and the QR code.
5. **Admin again:** the registration appears under **Registrations**. Delete it if it was a test.
6. **Events:** add one test event with a photo. Check it shows on the website, then delete it.

## Step 10: Connect the domain

**A. Add the domain to Cloudflare**

1. In the dashboard, click **Add a domain** (or **Websites → Add a site**). Enter the domain, e.g. `xaviaitech.com`, and pick the **Free** plan.
2. Cloudflare shows **2 nameservers**, e.g. `ada.ns.cloudflare.com` and `bob.ns.cloudflare.com`.

**B. Point the domain at Cloudflare**

3. Log in where the domain was bought. Find **Nameservers** (sometimes under *DNS* or *Manage domain*).
4. Choose **custom nameservers** and replace the existing ones with Cloudflare's 2. Save.
5. Wait until Cloudflare shows the domain as **Active**. Cloudflare emails you when it does. This usually takes minutes, but can take up to 24 hours.

**C. Attach the domain to the site**

6. Go to **Workers & Pages → xavi-community → Settings → Domains & Routes → Add → Custom domain**.
7. Enter `xaviaitech.com` and click **Add domain**.
8. Repeat with `www.xaviaitech.com` if you want the `www.` address to work too.

✅ **Success:** after a few minutes `https://xaviaitech.com` opens the site. HTTPS is set up automatically.

*(Optional)* To stop the old `workers.dev` address working: go to **Settings → Domains & Routes**, find **workers.dev**, and click **Disable**.

---

## After launch

### Updating the site

When you get new code:

```bash
npm install
npm run db:migrate:remote   # safe every time: it only runs new database changes
npm run deploy
```

### Changing the admin password

```bash
npx wrangler secret put ADMIN_PASSWORD
```

Everyone who is logged in is logged out and must use the new password.

### Backups

- The admin can download registrations at any time from **Registrations → Export to Excel (CSV)**.
- For a full database backup:

  ```bash
  npx wrangler d1 export xavi-db --remote --output backup-$(date +%F).sql
  ```

- D1 also keeps 30 days of history automatically ("Time Travel"), so you can roll back:

  ```bash
  npx wrangler d1 time-travel info xavi-db
  ```

### Logs and errors

- Dashboard: **Workers & Pages → xavi-community → Logs**.
- Live in the terminal: `npx wrangler tail`.

---

## Troubleshooting

| Problem | Cause and fix |
| --- | --- |
| Step 6 says *"Couldn't find a D1 DB with the name or binding 'xavi-db'"* | The `database_id` was not added in step 4, or you are logged in to a different account. Check with `npx wrangler whoami` and `npx wrangler d1 list`. |
| Step 5 or step 7 mentions R2 not being enabled | Do step 1, then run the command again. |
| Admin login says **"Something went wrong"** | The secrets are missing. Do step 8 and check both names are spelled exactly `ADMIN_PASSWORD` and `SESSION_SECRET`. |
| Admin login says **"Wrong password"** | Set it again with `npx wrangler secret put ADMIN_PASSWORD`. |
| The website loads but registering shows **"Something went wrong"** | The tables were not created. Run step 6. |
| The domain shows a Cloudflare error page | The domain is not **Active** yet (step 10, part B), or the custom domain was not added (part C). |
| Everything was fine, then it broke after an update | Run `npm run db:migrate:remote`, then `npm run deploy`. Check **Logs** for the error. |

## Quick reference

| Command | What it does |
| --- | --- |
| `npm run deploy` | Build and publish the site |
| `npm run db:migrate:remote` | Apply database changes online |
| `npx wrangler secret put ADMIN_PASSWORD` | Set or change the admin password |
| `npx wrangler tail` | Watch live logs |
| `npx wrangler d1 export xavi-db --remote --output backup.sql` | Download a database backup |
| `npx wrangler whoami` | Show which Cloudflare account you are logged in to |
