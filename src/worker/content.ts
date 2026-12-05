// Events and launches: database rows ↔ API objects, plus admin add/edit/delete.

import { Hono } from "hono";
import { EVENT_TYPES, LAUNCH_KINDS, type EventItem, type LaunchItem } from "../shared/types";
import type { AppEnv } from "./auth";
import { deleteImage, imageFrom, publicUrl, saveImage } from "./files";

type EventRow = Omit<EventItem, "image" | "featured"> & { image_key: string | null; featured: number };
type LaunchRow = Omit<LaunchItem, "image" | "spotlight"> & { image_key: string | null; spotlight: number };

export const toEvent = (r: EventRow): EventItem => ({
  id: r.id, title: r.title, date: r.date, time: r.time, place: r.place, type: r.type,
  description: r.description, image: publicUrl(r.image_key), featured: !!r.featured,
});

export const toLaunch = (r: LaunchRow): LaunchItem => ({
  id: r.id, title: r.title, kind: r.kind, date: r.date, author: r.author, link: r.link,
  description: r.description, image: publicUrl(r.image_key), spotlight: !!r.spotlight,
});

/** Today's date in India (YYYY-MM-DD). Events before this date are not shown publicly. */
export const todayIST = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

export class InputError extends Error {}

const text = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);
const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const flag = (f: FormData, k: string) => (f.get(k) === "1" ? 1 : 0);

// Each kind of content is described once; the routes below are shared.
const KINDS = {
  events: {
    table: "events",
    star: "featured",
    folder: "public/events",
    order: "date ASC, id ASC",
    toItem: toEvent as (r: never) => unknown,
    read(f: FormData) {
      const v = {
        title: text(f, "title", 200),
        date: text(f, "date", 10),
        time: text(f, "time", 60),
        place: text(f, "place", 200),
        type: text(f, "type", 30),
        description: text(f, "description", 2000),
        featured: flag(f, "featured"),
      };
      if (!v.title) throw new InputError("Please give the event a title.");
      if (!isDate(v.date)) throw new InputError("Please pick the event date.");
      if (!(EVENT_TYPES as readonly string[]).includes(v.type)) v.type = "Workshop";
      return v;
    },
  },
  launches: {
    table: "launches",
    star: "spotlight",
    folder: "public/launches",
    order: "date DESC, id DESC",
    toItem: toLaunch as (r: never) => unknown,
    read(f: FormData) {
      const v = {
        title: text(f, "title", 200),
        kind: text(f, "kind", 20),
        date: text(f, "date", 10),
        author: text(f, "author", 200),
        link: text(f, "link", 500),
        description: text(f, "description", 2000),
        spotlight: flag(f, "spotlight"),
      };
      if (!v.title) throw new InputError("Please give the launch a title.");
      if (v.date && !isDate(v.date)) throw new InputError("That launch date doesn't look right.");
      if (!(LAUNCH_KINDS as readonly string[]).includes(v.kind)) v.kind = "Book";
      if (v.link && !/^https?:\/\/\S+$/i.test(v.link)) throw new InputError("The link must start with https://");
      return v;
    },
  },
} as const;

export type ContentKind = keyof typeof KINDS;

export function contentRoutes(kind: ContentKind) {
  const k = KINDS[kind];
  const app = new Hono<AppEnv>();

  const list = async (db: D1Database) => {
    const { results } = await db.prepare(`SELECT * FROM ${k.table} ORDER BY ${k.order}`).all();
    return results.map((r) => k.toItem(r as never));
  };

  // Only one item can be featured / in the spotlight at a time.
  const clearOtherStars = (db: D1Database, keepId: number) =>
    db.prepare(`UPDATE ${k.table} SET ${k.star} = 0 WHERE id != ?`).bind(keepId);

  app.get("/", async (c) => c.json(await list(c.env.DB)));

  app.post("/", async (c) => {
    const form = await c.req.formData();
    const v = k.read(form);
    const file = imageFrom(form, "image");
    const imageKey = file ? await saveImage(c.env.FILES, k.folder, file) : null;
    const cols = [...Object.keys(v), "image_key"];
    const row = await c.env.DB
      .prepare(`INSERT INTO ${k.table} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")}) RETURNING id`)
      .bind(...Object.values(v), imageKey)
      .first<{ id: number }>();
    if (row && (v as Record<string, unknown>)[k.star]) await clearOtherStars(c.env.DB, row.id).run();
    return c.json(await list(c.env.DB));
  });

  app.put("/:id{[0-9]+}", async (c) => {
    const id = Number(c.req.param("id"));
    const old = await c.env.DB.prepare(`SELECT image_key FROM ${k.table} WHERE id = ?`).bind(id).first<{ image_key: string | null }>();
    if (!old) return c.json({ error: "Not found" }, 404);
    const form = await c.req.formData();
    const v = k.read(form);
    const file = imageFrom(form, "image");
    let imageKey = old.image_key;
    if (file || form.get("removeImage") === "1") {
      await deleteImage(c.env.FILES, old.image_key);
      imageKey = file ? await saveImage(c.env.FILES, k.folder, file) : null;
    }
    const sets = [...Object.keys(v), "image_key"].map((col) => `${col} = ?`).join(", ");
    const stmts = [c.env.DB.prepare(`UPDATE ${k.table} SET ${sets} WHERE id = ?`).bind(...Object.values(v), imageKey, id)];
    if ((v as Record<string, unknown>)[k.star]) stmts.push(clearOtherStars(c.env.DB, id));
    await c.env.DB.batch(stmts);
    return c.json(await list(c.env.DB));
  });

  app.delete("/:id{[0-9]+}", async (c) => {
    const id = Number(c.req.param("id"));
    const old = await c.env.DB.prepare(`DELETE FROM ${k.table} WHERE id = ? RETURNING image_key`).bind(id).first<{ image_key: string | null }>();
    if (old) await deleteImage(c.env.FILES, old.image_key);
    return c.json(await list(c.env.DB));
  });

  return app;
}
