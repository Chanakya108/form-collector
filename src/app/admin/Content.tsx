// Admin · Events & launches — add, edit and delete what shows on the homepage.

import { useEffect, useState } from "react";
import { EVENT_TYPES, LAUNCH_KINDS, type EventItem, type LaunchItem } from "../../shared/types";
import { api, ApiError } from "../api";
import { Check, Plus, Trash } from "../components/Icons";
import { colorFor, cx, fmt, shrinkImage, todayStr } from "../util";

type Section = "events" | "launches";
type Item = EventItem | LaunchItem;

interface Draft {
  id?: number;
  title: string;
  date: string;
  time: string;
  place: string;
  type: string;
  kind: string;
  author: string;
  link: string;
  description: string;
  star: boolean;
  image: string | null; // current saved image URL
  newImage: File | null;
  newImageUrl: string;
  removeImage: boolean;
}

const blank = (): Draft => ({
  title: "", date: "", time: "", place: "", type: "Workshop", kind: "Book", author: "", link: "",
  description: "", star: false, image: null, newImage: null, newImageUrl: "", removeImage: false,
});

const toDraft = (it: Item): Draft => ({
  ...blank(),
  id: it.id,
  title: it.title,
  date: it.date,
  description: it.description,
  image: it.image,
  ...("place" in it
    ? { time: it.time, place: it.place, type: it.type, star: it.featured }
    : { kind: it.kind, author: it.author, link: it.link, star: it.spotlight }),
});

const pretty = (d: string) => (d ? fmt(d, "en-IN", { day: "numeric", month: "short", year: "numeric" }) : "No date yet");
const isPast = (it: Item) => "place" in it && it.date < todayStr();

export default function Content() {
  const [section, setSection] = useState<Section>("events");
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [launches, setLaunches] = useState<LaunchItem[] | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState("");
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState<number | null>(null);

  useEffect(() => {
    api.get<EventItem[]>("/api/admin/events").then(setEvents).catch((e) => setError(e.message));
    api.get<LaunchItem[]>("/api/admin/launches").then(setLaunches).catch((e) => setError(e.message));
  }, []);

  const isEvents = section === "events";
  const list: Item[] = (isEvents ? events : launches) ?? [];
  const setList = (items: Item[]) => (isEvents ? setEvents(items as EventItem[]) : setLaunches(items as LaunchItem[]));

  const okToLeave = () => !dirty || window.confirm("You have unsaved changes. Discard them?");

  const open = (d: Draft | null) => {
    if (!okToLeave()) return;
    if (draft?.newImageUrl) URL.revokeObjectURL(draft.newImageUrl);
    setDraft(d);
    setDirty(false);
    setSaved("");
    setError("");
  };

  const switchTab = (s: Section) => {
    if (s === section || !okToLeave()) return;
    setDirty(false);
    setSection(s);
    setDraft(null);
    setConfirm(null);
    setSaved("");
    setError("");
  };

  const edit = (patch: Partial<Draft>) => {
    setDraft((d) => (d ? { ...d, ...patch } : d));
    setDirty(true);
    setSaved("");
  };

  const onImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const small = await shrinkImage(file, 1800);
      if (draft?.newImageUrl) URL.revokeObjectURL(draft.newImageUrl);
      edit({ newImage: small, newImageUrl: URL.createObjectURL(small), removeImage: false });
    } catch {
      setError("Please choose a JPG or PNG image.");
    }
  };

  const save = async () => {
    if (!draft) return;
    setError("");
    const fd = new FormData();
    fd.append("title", draft.title);
    fd.append("date", draft.date);
    fd.append("description", draft.description);
    if (isEvents) {
      fd.append("time", draft.time);
      fd.append("place", draft.place);
      fd.append("type", draft.type);
      fd.append("featured", draft.star ? "1" : "0");
    } else {
      fd.append("kind", draft.kind);
      fd.append("author", draft.author);
      fd.append("link", draft.link);
      fd.append("spotlight", draft.star ? "1" : "0");
    }
    if (draft.newImage) fd.append("image", draft.newImage);
    if (draft.removeImage) fd.append("removeImage", "1");

    setSaving(true);
    try {
      const url = `/api/admin/${section}${draft.id ? `/${draft.id}` : ""}`;
      const before = new Set(list.map((x) => x.id));
      const next = draft.id ? await api.put<Item[]>(url, fd) : await api.post<Item[]>(url, fd);
      setList(next);
      const id = draft.id ?? next.find((x) => !before.has(x.id))?.id;
      const item = next.find((x) => x.id === id);
      if (draft.newImageUrl) URL.revokeObjectURL(draft.newImageUrl);
      setDraft(item ? toDraft(item) : null);
      setDirty(false);
      setSaved(item && isPast(item) ? "Saved — but the date has passed, so it's hidden from the website." : "Saved — live on the website");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    try {
      const next = await api.del<Item[]>(`/api/admin/${section}/${id}`);
      setList(next);
      if (draft?.id === id) { setDraft(null); setDirty(false); }
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't delete.");
    }
    setConfirm(null);
  };

  if (!events || !launches) return error ? <p className="a-error">{error}</p> : <div className="loading">Loading…</div>;

  const starWord = isEvents ? "FEATURED" : "SPOTLIGHT";
  const preview = draft ? (draft.newImageUrl || (!draft.removeImage && draft.image) || "") : "";
  const dc = colorFor(draft?.id ?? list.length + 1);

  return (
    <>
      <div className="tabs" role="tablist" aria-label="What to manage">
        {(["events", "launches"] as Section[]).map((s) => (
          <button key={s} type="button" role="tab" aria-selected={section === s} onClick={() => switchTab(s)}>
            {s === "events" ? "Upcoming events" : "Launches"}
            <span>{(s === "events" ? events : launches).length}</span>
          </button>
        ))}
      </div>

      <div className="page-head">
        <div>
          <h1>{isEvents ? "Upcoming events" : "Books, magazines & articles"}</h1>
          <p>
            {isEvents
              ? "Everything here shows on the homepage. The featured event gets the big spot at the top of the events section. Events disappear from the website by themselves once their date has passed."
              : "Everything here shows in the New launches section. The spotlight launch gets the big card."}
          </p>
        </div>
        <button type="button" className="a-btn dark" onClick={() => open(blank())}>
          <Plus size={18} color="#D6F84C" />{isEvents ? "Add event" : "Add launch"}
        </button>
      </div>

      <div className="c-layout">
        <section className="c-list" aria-label={isEvents ? "Events" : "Launches"}>
          {list.length === 0 && (
            <div className="c-empty">
              <b>Nothing here yet</b>
              <span>Add your first one — it goes live on the homepage straight away.</span>
            </div>
          )}
          {list.map((it) => {
            const ev = "place" in it ? it : null;
            const la = "kind" in it ? it : null;
            const c = colorFor(it.id);
            const star = ev ? ev.featured : la!.spotlight;
            const past = isPast(it);
            const selected = draft?.id === it.id;
            return (
              <article key={it.id} className={cx("c-item", selected && "sel", past && "past")}>
                <div className={cx("thumb", ev ? "ev" : "la")} aria-hidden="true" style={{ background: c.bg, color: c.fg }}>
                  {it.image ? <img src={it.image} alt="" /> : <span className="ring" style={{ borderColor: c.ring }} />}
                  {!it.image && (
                    <>
                      <b>{ev ? (it.date.slice(8, 10) || "—") : it.title.split(" ")[0]}</b>
                      <small>{ev ? fmt(it.date, "en-IN", { month: "short" }).toUpperCase() : la!.kind.toUpperCase()}</small>
                    </>
                  )}
                </div>
                <div className="c-info">
                  <div className="mini">
                    {star && <span className="star">{starWord}</span>}
                    <span>{(ev ? ev.type : la!.kind).toUpperCase()}</span>
                    {past && <span className="past">DATE PASSED · HIDDEN FROM WEBSITE</span>}
                  </div>
                  <h2>{it.title}</h2>
                  <p>
                    {ev
                      ? `${pretty(ev.date)} · ${ev.time || "Time TBC"} · ${ev.place || "Place TBC"}`
                      : `${la!.author || "No author yet"} · ${pretty(la!.date)}`}
                  </p>
                </div>
                <div className="c-actions">
                  <button type="button" className={cx("a-btn sm", selected && "dark")} style={{ height: 40 }} onClick={() => !selected && open(toDraft(it))}>
                    {selected ? "Editing" : "Edit"}
                  </button>
                  <button type="button" className="icon-btn" aria-label={`Delete ${it.title}`} onClick={() => setConfirm(it.id)}>
                    <Trash size={18} color="#2A2D33" />
                  </button>
                </div>
                {confirm === it.id && (
                  <div className="c-confirm">
                    <span>Delete this from the website? You can't undo this.</span>
                    <span>
                      <button type="button" className="a-btn sm" onClick={() => setConfirm(null)}>Keep it</button>
                      <button type="button" className="a-btn danger" onClick={() => remove(it.id)}>Delete</button>
                    </span>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        <section className="a-card editor" aria-label="Editor">
          {!draft ? (
            <p style={{ margin: 0, fontSize: 15, color: "#4E5159" }}>Pick something on the left to edit it, or add a new one.</p>
          ) : (
            <>
              <div className="editor-head">
                <h2>{draft.id ? (isEvents ? "Edit event" : "Edit launch") : (isEvents ? "New event" : "New launch")}</h2>
                <span>{draft.id ? (dirty ? "UNSAVED CHANGES" : "● LIVE") : "NOT SAVED YET"}</span>
              </div>

              <div>
                <label className="img-pick">
                  <input type="file" accept="image/*" onChange={onImage} />
                  {preview ? (
                    <img className="pv" src={preview} alt="" />
                  ) : (
                    <span className="pv" aria-hidden="true" style={{ background: dc.bg, color: dc.fg }}>
                      {isEvents ? (draft.date.slice(8, 10) || "—") : (draft.title.charAt(0) || "—")}
                    </span>
                  )}
                  <span>
                    <b>{preview ? (isEvents ? "Replace event photo" : "Replace cover image") : (isEvents ? "Add event photo" : "Add cover image")}</b>
                    <small>JPG or PNG. No image? We'll show a designed cover.</small>
                  </span>
                </label>
                {preview && (
                  <button type="button" className="link-btn" onClick={() => edit({ newImage: null, newImageUrl: "", removeImage: true })}>
                    Remove image
                  </button>
                )}
              </div>

              <div>
                <label className="a-label" htmlFor="c-title">Title</label>
                <input id="c-title" className="a-input" type="text" value={draft.title} maxLength={200} onChange={(e) => edit({ title: e.target.value })} />
              </div>

              {isEvents ? (
                <>
                  <div className="e-grid">
                    <div>
                      <label className="a-label" htmlFor="c-date">Date</label>
                      <input id="c-date" className="a-input" type="date" value={draft.date} onChange={(e) => edit({ date: e.target.value })} />
                    </div>
                    <div>
                      <label className="a-label" htmlFor="c-time">Time</label>
                      <input id="c-time" className="a-input" type="text" placeholder="10:00 AM – 1:00 PM" value={draft.time} maxLength={60} onChange={(e) => edit({ time: e.target.value })} />
                    </div>
                  </div>
                  <div className="e-grid">
                    <div>
                      <label className="a-label" htmlFor="c-place">Place</label>
                      <input id="c-place" className="a-input" type="text" placeholder="Hall, taluka, district" value={draft.place} maxLength={200} onChange={(e) => edit({ place: e.target.value })} />
                    </div>
                    <div>
                      <label className="a-label" htmlFor="c-type">Type</label>
                      <select id="c-type" className="a-input" value={draft.type} onChange={(e) => edit({ type: e.target.value })}>
                        {EVENT_TYPES.map((t) => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="e-grid">
                    <div>
                      <label className="a-label" htmlFor="c-kind">Kind</label>
                      <select id="c-kind" className="a-input" value={draft.kind} onChange={(e) => edit({ kind: e.target.value })}>
                        {LAUNCH_KINDS.map((k) => <option key={k}>{k}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="a-label" htmlFor="c-ldate">Launch date <em>(optional)</em></label>
                      <input id="c-ldate" className="a-input" type="date" value={draft.date} onChange={(e) => edit({ date: e.target.value })} />
                    </div>
                  </div>
                  <div>
                    <label className="a-label" htmlFor="c-by">Author or issue</label>
                    <input id="c-by" className="a-input" type="text" placeholder="by Author name / Issue 02" value={draft.author} maxLength={200} onChange={(e) => edit({ author: e.target.value })} />
                  </div>
                  <div>
                    <label className="a-label" htmlFor="c-link">Read or buy link <em>(optional)</em></label>
                    <input id="c-link" className="a-input" type="url" placeholder="https://" value={draft.link} maxLength={500} onChange={(e) => edit({ link: e.target.value })} />
                  </div>
                </>
              )}

              <div>
                <label className="a-label" htmlFor="c-blurb">Short description</label>
                <textarea id="c-blurb" className="a-input" rows={3} value={draft.description} maxLength={2000} onChange={(e) => edit({ description: e.target.value })} />
              </div>

              <div className="switches">
                <button type="button" role="switch" className="switch" aria-checked={draft.star} onClick={() => edit({ star: !draft.star })}>
                  <span>
                    <b>{isEvents ? "Feature on homepage" : "Spotlight this launch"}</b>
                    <small>{isEvents ? "Gets the big card. Only one event can be featured." : "Gets the big card. Only one launch can be in the spotlight."}</small>
                  </span>
                  <span className="knob" aria-hidden="true"><i /></span>
                </button>
              </div>

              {error && <p className="a-error" role="alert">{error}</p>}

              <div className="save-row">
                <button type="button" className="a-btn dark" onClick={save} disabled={saving}>
                  {saving ? "Saving…" : draft.id ? "Save changes" : isEvents ? "Add event" : "Add launch"}
                </button>
                {!draft.id && <button type="button" className="a-btn" onClick={() => open(null)}>Cancel</button>}
                {saved && (
                  <span className="a-status" role="status" style={{ color: saved.includes("passed") ? "#A15C00" : "#1F7A3A" }}>
                    <Check size={18} />{saved}
                  </span>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </>
  );
}
