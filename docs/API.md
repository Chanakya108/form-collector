# API endpoints

The website and the admin area use these endpoints. They all live under `/api` on the same domain, e.g. `https://xaviaitech.com/api/site`. Every other URL serves the website itself. The code is in `src/worker/`.

You don't need to call these yourself: the website and admin pages do. This list is for developers and for checking things.

## Public (anyone)

| Method | Path | What it does |
| --- | --- | --- |
| `GET` | `/api/site` | Upcoming events (today onwards, India time, soonest first) and all launches (newest first). |
| `POST` | `/api/register` | Saves a registration. Sent as a form (`multipart/form-data`): `name`, `phone`, `email`, `street`, `state`, `district`, `taluka`, optional `photo`. Returns `{ ok, updated, group }`, where `group` is the WhatsApp/Telegram link and QR settings. The same phone number updates the existing entry. |
| `GET` | `/api/files/public/…` | Public images: event photos, launch covers, the uploaded QR. |

## Admin login

| Method | Path | What it does |
| --- | --- | --- |
| `POST` | `/api/admin/login` | JSON `{ "password": "…" }`. Sets the login cookie (7 days). |
| `POST` | `/api/admin/logout` | Clears the login cookie. |
| `GET` | `/api/admin/me` | `{ "admin": true/false }`: whether this browser is logged in. |

## Admin only (needs the login cookie, otherwise `401`)

| Method | Path | What it does |
| --- | --- | --- |
| `GET` | `/api/admin/registrations` | Everyone who registered, newest first. |
| `DELETE` | `/api/admin/registrations/:id` | Delete one registration and its photo. |
| `GET` | `/api/admin/photos/:id` | A registered person's photo (private). |
| `GET` | `/api/admin/events` | All events, including past ones. |
| `POST` | `/api/admin/events` | Add an event (form: `title`, `date`, `time`, `place`, `type`, `description`, `featured`, optional `image`). |
| `PUT` | `/api/admin/events/:id` | Edit an event (same fields; `removeImage=1` removes its image). |
| `DELETE` | `/api/admin/events/:id` | Delete an event and its image. |
| `GET` | `/api/admin/launches` | All launches. |
| `POST` | `/api/admin/launches` | Add a launch (form: `title`, `kind`, `date`, `author`, `link`, `description`, `spotlight`, optional `image`). |
| `PUT` | `/api/admin/launches/:id` | Edit a launch. |
| `DELETE` | `/api/admin/launches/:id` | Delete a launch and its image. |
| `GET` | `/api/admin/group` | Current group link and QR settings. |
| `PUT` | `/api/admin/group` | Save them (form: `platform`, `groupName`, `waLink`, `tgLink`, `qrMode`, `message`, optional `qr` image). |

## Errors

Errors come back as JSON `{ "error": "message" }`:

- `400`: a problem with what was sent (the message says what)
- `401`: not logged in, or wrong password
- `404`: not found
- `500`: something went wrong on the server (details in Cloudflare **Logs**)

## Pages (not API)

| URL | Page |
| --- | --- |
| `/` | The website |
| `/admin/login` | Admin login |
| `/admin` | Registrations |
| `/admin/content` | Events & launches |
| `/admin/group` | Group link & QR |
