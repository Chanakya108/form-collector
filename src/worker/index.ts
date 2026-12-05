// The API. Everything under /api/* runs here; every other URL is the React website
// (served from static assets, see "assets" in wrangler.jsonc).

import { Hono } from "hono";
import { DEFAULT_GROUP, type GroupSettings, type Platform, type Registration, type RegisterResult, type SiteData } from "../shared/types";
import { checkPassword, endSession, isAdmin, requireAdmin, startSession, type AppEnv } from "./auth";
import { InputError, contentRoutes, toEvent, toLaunch, todayIST } from "./content";
import { UploadError, deleteImage, imageFrom, publicUrl, saveImage, serveImage } from "./files";

const app = new Hono<AppEnv>().basePath("/api");

app.onError((err, c) => {
  if (err instanceof InputError || err instanceof UploadError) return c.json({ error: err.message }, 400);
  console.error(err);
  return c.json({ error: "Something went wrong. Please try again." }, 500);
});

// ---------- Group link & QR (stored as one JSON row in settings) ----------

type StoredGroup = Omit<GroupSettings, "qrImage"> & { qrImageKey: string | null };

async function loadGroup(db: D1Database): Promise<StoredGroup> {
  const row = await db.prepare("SELECT value FROM settings WHERE key = 'group'").first<{ value: string }>();
  const { qrImage: _ignored, ...defaults } = DEFAULT_GROUP;
  return { ...defaults, qrImageKey: null, ...(row ? JSON.parse(row.value) : {}) };
}

const publicGroup = ({ qrImageKey, ...g }: StoredGroup): GroupSettings => ({ ...g, qrImage: publicUrl(qrImageKey) });

// ---------- Public ----------

app.get("/site", async (c) => {
  const [events, launches] = await c.env.DB.batch([
    c.env.DB.prepare("SELECT * FROM events WHERE date >= ? ORDER BY date ASC, id ASC").bind(todayIST()),
    c.env.DB.prepare("SELECT * FROM launches ORDER BY date DESC, id DESC"),
  ]);
  const data: SiteData = {
    events: events.results.map((r) => toEvent(r as never)),
    launches: launches.results.map((r) => toLaunch(r as never)),
  };
  return c.json(data);
});

app.post("/register", async (c) => {
  const f = await c.req.formData().catch(() => {
    throw new InputError("Please fill the form and try again.");
  });
  const val = (k: string, max: number) => String(f.get(k) ?? "").replace(/\s+/g, " ").trim().slice(0, max);

  const group = publicGroup(await loadGroup(c.env.DB));
  // Hidden "website" field: people never see it, spam bots fill it in. Pretend success, save nothing.
  if (val("website", 200)) return c.json<RegisterResult>({ ok: true, updated: false, group });

  const r = {
    name: val("name", 100),
    phone: val("phone", 20).replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""),
    email: val("email", 200),
    street: val("street", 200),
    state: val("state", 100),
    district: val("district", 100),
    taluka: val("taluka", 100),
  };
  if (!r.name) throw new InputError("Please enter your name.");
  if (!/^[6-9]\d{9}$/.test(r.phone)) throw new InputError("Enter a 10-digit mobile number.");
  if (r.email && !/^\S+@\S+\.\S+$/.test(r.email)) throw new InputError("That email doesn't look right.");
  if (!r.street) throw new InputError("Please enter your street or village.");
  if (!r.state || !r.district || !r.taluka) throw new InputError("Please pick your state, district and taluka.");

  const photo = imageFrom(f, "photo");
  const before = await c.env.DB.prepare("SELECT photo_key FROM registrations WHERE phone = ?").bind(r.phone).first<{ photo_key: string | null }>();
  const photoKey = photo ? await saveImage(c.env.FILES, "photos", photo) : null;

  // Same mobile number again → update the existing entry (keep the old photo unless a new one was sent).
  const upsert = c.env.DB.prepare(
    `INSERT INTO registrations (name, phone, email, street, state, district, taluka, photo_key)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(phone) DO UPDATE SET
       name = excluded.name, email = excluded.email, street = excluded.street,
       state = excluded.state, district = excluded.district, taluka = excluded.taluka,
       photo_key = COALESCE(excluded.photo_key, registrations.photo_key),
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`,
  ).bind(r.name, r.phone, r.email, r.street, r.state, r.district, r.taluka, photoKey);
  try {
    await upsert.run();
  } catch (err) {
    await deleteImage(c.env.FILES, photoKey); // don't leave an unused photo behind
    throw err;
  }
  if (photoKey && before?.photo_key) await deleteImage(c.env.FILES, before.photo_key);

  return c.json<RegisterResult>({ ok: true, updated: !!before, group });
});

// Public images (event images, launch covers, QR). Visitor photos are NOT served here.
app.get("/files/public/*", async (c) => {
  let key: string;
  try {
    key = decodeURIComponent(new URL(c.req.url).pathname.replace(/^\/api\/files\//, ""));
  } catch {
    return c.notFound();
  }
  if (key.includes("..")) return c.notFound();
  return serveImage(c.env.FILES, key, false);
});

// ---------- Admin login ----------

app.post("/admin/login", async (c) => {
  const { password } = await c.req.json<{ password?: string }>().catch(() => ({ password: "" }));
  if (!password || !(await checkPassword(c.env, password))) {
    await new Promise((r) => setTimeout(r, 800)); // slow down password guessing
    return c.json({ error: "Wrong password." }, 401);
  }
  await startSession(c);
  return c.json({ ok: true });
});

app.post("/admin/logout", (c) => {
  endSession(c);
  return c.json({ ok: true });
});

app.get("/admin/me", async (c) => c.json({ admin: await isAdmin(c) }));

// ---------- Admin (everything below needs the login cookie) ----------

const admin = new Hono<AppEnv>();
admin.use("*", requireAdmin);

type RegRow = Omit<Registration, "photo" | "createdAt" | "updatedAt"> & { photo_key: string | null; created_at: string; updated_at: string };

admin.get("/registrations", async (c) => {
  const { results } = await c.env.DB.prepare("SELECT * FROM registrations ORDER BY created_at DESC").all<RegRow>();
  const list: Registration[] = results.map((r) => ({
    id: r.id, name: r.name, phone: r.phone, email: r.email, street: r.street,
    state: r.state, district: r.district, taluka: r.taluka,
    photo: r.photo_key ? `/api/admin/photos/${r.id}` : null,
    createdAt: r.created_at, updatedAt: r.updated_at,
  }));
  return c.json(list);
});

admin.delete("/registrations/:id{[0-9]+}", async (c) => {
  const row = await c.env.DB.prepare("DELETE FROM registrations WHERE id = ? RETURNING photo_key")
    .bind(Number(c.req.param("id"))).first<{ photo_key: string | null }>();
  if (row) await deleteImage(c.env.FILES, row.photo_key);
  return c.json({ ok: true });
});

admin.get("/photos/:id{[0-9]+}", async (c) => {
  const row = await c.env.DB.prepare("SELECT photo_key FROM registrations WHERE id = ?")
    .bind(Number(c.req.param("id"))).first<{ photo_key: string | null }>();
  if (!row?.photo_key) return c.notFound();
  return serveImage(c.env.FILES, row.photo_key, true);
});

admin.route("/events", contentRoutes("events"));
admin.route("/launches", contentRoutes("launches"));

admin.get("/group", async (c) => c.json(publicGroup(await loadGroup(c.env.DB))));

admin.put("/group", async (c) => {
  const f = await c.req.formData();
  const val = (k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
  const old = await loadGroup(c.env.DB);

  const platform = (["WhatsApp", "Telegram", "Both"].includes(val("platform", 20)) ? val("platform", 20) : "WhatsApp") as Platform;
  const g: StoredGroup = {
    platform,
    groupName: val("groupName", 100) || DEFAULT_GROUP.groupName,
    waLink: val("waLink", 500),
    tgLink: val("tgLink", 500),
    qrMode: val("qrMode", 10) === "upload" ? "upload" : "auto",
    qrImageKey: old.qrImageKey,
    message: val("message", 300),
  };
  for (const [link, label] of [[g.waLink, "WhatsApp"], [g.tgLink, "Telegram"]] as const) {
    if (link && !/^https:\/\/\S+$/i.test(link)) throw new InputError(`The ${label} link must start with https://`);
  }
  if (platform !== "Telegram" && !g.waLink) throw new InputError("Please paste the WhatsApp invite link.");
  if (platform !== "WhatsApp" && !g.tgLink) throw new InputError("Please paste the Telegram invite link.");

  const qr = imageFrom(f, "qr");
  if (g.qrMode === "upload" && !qr && !g.qrImageKey) throw new InputError("Please upload the QR image, or choose “Make it from the link”.");
  if (qr) g.qrImageKey = await saveImage(c.env.FILES, "public/qr", qr);

  try {
    await c.env.DB.prepare("INSERT INTO settings (key, value) VALUES ('group', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
      .bind(JSON.stringify(g)).run();
  } catch (err) {
    if (qr) await deleteImage(c.env.FILES, g.qrImageKey);
    throw err;
  }
  // Only now is the old QR image unused.
  if (qr) await deleteImage(c.env.FILES, old.qrImageKey);
  return c.json(publicGroup(g));
});

app.route("/admin", admin);

app.all("*", (c) => c.json({ error: "Not found" }, 404));

export default app;
