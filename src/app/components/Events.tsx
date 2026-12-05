// "Upcoming events" section: one big featured event + a grid of the rest.

import type { EventItem } from "../../shared/types";
import { useLabel, useLang } from "../i18n";
import { colorFor, daysUntil, fmt } from "../util";
import { Arrow, Calendar, Clock, Pin } from "./Icons";

export function useCountdown() {
  const { t } = useLang();
  return (date: string) => {
    const n = daysUntil(date);
    return n <= 0 ? t("count.today") : n === 1 ? t("count.tomorrow") : t("count.days", { n });
  };
}

const calendarLink = (e: EventItem) => {
  const start = e.date.replace(/-/g, "");
  const d = new Date(e.date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + 1);
  const end = d.toISOString().slice(0, 10).replace(/-/g, "");
  const details = [e.time, e.description].filter(Boolean).join("\n\n");
  const q = new URLSearchParams({ action: "TEMPLATE", text: e.title, dates: `${start}/${end}`, details, location: e.place });
  return `https://calendar.google.com/calendar/render?${q}`;
};

const mapsLink = (place: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
const hasDirections = (e: EventItem) => !!e.place && e.type !== "Online";

export default function Events({ events }: { events: EventItem[] }) {
  const { t, locale } = useLang();
  const label = useLabel();
  const countdown = useCountdown();
  const featured = events.find((e) => e.featured) ?? events[0];
  const rest = events.filter((e) => e !== featured);
  const up = (s: string) => s.toLocaleUpperCase(locale);

  return (
    <section id="events" className="events">
      <div className="section-inner">
        <div className="section-head">
          <div>
            <p className="k mono">{t("ev.kicker")}</p>
            <h2>{t("ev.title")}</h2>
          </div>
          <p className="s">{t("ev.sub")}</p>
        </div>

        {!featured && <p className="empty-dark">{t("ev.none")}</p>}

        {featured && (
          <article className="featured">
            {featured.image ? (
              <div className="feat-photo">
                <img src={featured.image} alt="" />
                <span className="date-badge">
                  <small>{up(fmt(featured.date, locale, { month: "short" }))}</small>
                  <strong>{fmt(featured.date, "en-IN", { day: "2-digit" })}</strong>
                  <small>{up(fmt(featured.date, locale, { weekday: "short" }))}</small>
                </span>
              </div>
            ) : (
              <div className="feat-art" aria-hidden="true">
                <span className="ring r1" /><span className="ring r2" /><span className="dot" />
                <p className="when mono">
                  {up(fmt(featured.date, locale, { month: "short" }))} {featured.date.slice(0, 4)} · {up(fmt(featured.date, locale, { weekday: "short" }))}
                </p>
                <p className="day">{fmt(featured.date, "en-IN", { day: "2-digit" })}</p>
              </div>
            )}
            <div className="feat-body">
              <div className="chips">
                <span className="chip chip-lime">{t("ev.featured")}</span>
                <span className="chip chip-dark-outline">{up(label("type", featured.type))}</span>
                <span className="chip chip-dark-outline lime">{countdown(featured.date)}</span>
              </div>
              <h3>{featured.title}</h3>
              <ul className="facts">
                <li><Calendar color="#D6F84C" />{fmt(featured.date, locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</li>
                {featured.time && <li><Clock color="#D6F84C" />{featured.time}</li>}
                {featured.place && <li><Pin color="#D6F84C" />{featured.place}</li>}
              </ul>
              {featured.description && <p className="blurb">{featured.description}</p>}
              <div className="actions">
                <a className="btn btn-lime" href={calendarLink(featured)} target="_blank" rel="noopener noreferrer">{t("ev.addCal")}</a>
                {hasDirections(featured) && (
                  <a className="btn btn-ghost-dark" href={mapsLink(featured.place)} target="_blank" rel="noopener noreferrer">{t("ev.directions")}</a>
                )}
              </div>
            </div>
          </article>
        )}

        {rest.length > 0 && (
          <div className="ev-grid">
            {rest.map((e) => {
              const c = colorFor(e.id);
              return (
                <article className="ev-card" key={e.id}>
                  <div className={`ev-art${e.image ? " has-img" : ""}`} style={{ background: c.bg, color: c.fg }}>
                    {e.image ? (
                      <img src={e.image} alt="" />
                    ) : (
                      <>
                        <span className="ring r1" style={{ borderColor: c.ring }} />
                        <span className="ring r2" style={{ borderColor: c.ring }} />
                      </>
                    )}
                    <div className="ev-date">
                      <strong>{fmt(e.date, "en-IN", { day: "2-digit" })}</strong>
                      <small>{up(fmt(e.date, locale, { month: "short" }))} {e.date.slice(0, 4)}</small>
                    </div>
                    <span className="chip">{up(label("type", e.type))}</span>
                  </div>
                  <div className="ev-body">
                    <p className="short mono">
                      {up(fmt(e.date, locale, { weekday: "short", day: "numeric", month: "short" }))}{e.time ? ` · ${e.time}` : ""}
                    </p>
                    <h3>{e.title}</h3>
                    {e.place && <p className="place"><Pin size={16} color="#B9BCC4" />{e.place}</p>}
                    {e.description && <p className="blurb">{e.description}</p>}
                    <div className="ev-links">
                      <a href={calendarLink(e)} target="_blank" rel="noopener noreferrer">{t("ev.addCal")}<Arrow size={16} color="#D6F84C" /></a>
                      {hasDirections(e) && (
                        <a href={mapsLink(e.place)} target="_blank" rel="noopener noreferrer">{t("ev.directions")}<Arrow size={16} color="#D6F84C" /></a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
