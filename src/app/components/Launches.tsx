// "New launches" section: spotlight card + the "On the shelf" row.

import { useState } from "react";
import type { LaunchItem } from "../../shared/types";
import { useLabel, useLang } from "../i18n";
import { colorFor, daysUntil, fmt } from "../util";
import { Arrow } from "./Icons";

const ACCENT: Record<string, string> = { "#2E3BF0": "#D6F84C", "#D6F84C": "#2E3BF0", "#F2EEE3": "#2E3BF0", "#8C93FF": "#FFFFFF", "#0F1115": "#D6F84C" };
const SIZES = [{ h: 280, r: "3 / 4" }, { h: 262, r: "2 / 3" }, { h: 236, r: "3 / 4" }, { h: 270, r: "2 / 3" }, { h: 280, r: "3 / 4" }];

/** Book/magazine cover: the uploaded image, or a designed cover in the brand colours. */
export function Cover({ item, kicker, style }: { item: LaunchItem; kicker: string; style?: React.CSSProperties }) {
  const c = colorFor(item.id);
  return (
    <div className="book" aria-hidden="true" style={{ background: c.bg, color: c.fg, ...style }}>
      {item.image ? (
        <img src={item.image} alt="" />
      ) : (
        <>
          <span className="bk">{kicker}</span>
          <span className="bt">{item.title}</span>
          <span className="bf"><i style={{ background: ACCENT[c.bg] }} /><span>XAVI AI TECH</span></span>
        </>
      )}
    </div>
  );
}

export default function Launches({ launches }: { launches: LaunchItem[] }) {
  const { t, locale } = useLang();
  const label = useLabel();
  const [filter, setFilter] = useState<"All" | "Book" | "Magazine" | "Article">("All");
  const up = (s: string) => s.toLocaleUpperCase(locale);

  const spot = launches.find((l) => l.spotlight) ?? launches[0];
  const others = launches.filter((l) => l !== spot);
  const shelf = others.filter((l) => filter === "All" || l.kind === filter);

  const dateLine = (l: LaunchItem) => {
    if (!l.date) return "";
    const d = fmt(l.date, locale, { day: "numeric", month: "short", year: "numeric" });
    return daysUntil(l.date) > 0 ? t("la.launching", { date: d }) : t("la.launched", { date: d });
  };
  const status = (l: LaunchItem) => (!l.date ? "" : daysUntil(l.date) > 0 ? t("la.soon") : t("la.outNow"));

  const pills: [typeof filter, string][] = [["All", t("la.all")], ["Book", t("la.books")], ["Magazine", t("la.magazines")], ["Article", t("la.articles")]];

  return (
    <section id="launches" className="launches">
      <div className="section-inner">
        <div className="section-head">
          <div>
            <p className="k mono">{t("la.kicker")}</p>
            <h2>{t("la.title")}</h2>
            <p className="s">{t("la.sub")}</p>
          </div>
        </div>

        {!spot && <p className="empty-light">{t("la.none")}</p>}

        {spot && (
          <article className="spot">
            <div className="spot-art">
              <Cover item={spot} kicker={up(label("kind", spot.kind))} />
            </div>
            <div className="spot-body">
              <div className="chips">
                <span className="chip chip-blue">{t("la.spotlight")}</span>
                <span className="chip chip-outline">{up(label("kind", spot.kind))}</span>
              </div>
              <h3>{spot.title}</h3>
              {(spot.author || spot.date) && (
                <p className="by">
                  {spot.author}
                  {spot.author && spot.date && " · "}
                  {spot.date && <strong>{dateLine(spot)}</strong>}
                </p>
              )}
              {spot.description && <p className="blurb">{spot.description}</p>}
              {spot.link && (
                <div className="actions">
                  <a className="btn btn-dark" href={spot.link} target="_blank" rel="noopener noreferrer">
                    {t("la.readMore")}<Arrow size={18} color="#D6F84C" />
                  </a>
                </div>
              )}
            </div>
          </article>
        )}

        {others.length > 0 && (
          <div className="shelf">
            <div className="shelf-head">
              <h3>{t("la.shelf")}</h3>
              <div className="pills" role="group" aria-label={t("la.shelf")}>
                {pills.map(([k, text]) => (
                  <button key={k} type="button" className="pill" aria-pressed={filter === k} onClick={() => setFilter(k)}>{text}</button>
                ))}
              </div>
            </div>
            {shelf.length === 0 ? (
              <p className="empty-light">{t("la.noneKind")}</p>
            ) : (
              <div className="shelf-grid">
                {shelf.map((l, i) => {
                  const size = SIZES[i % SIZES.length];
                  const inner = (
                    <>
                      <div className="shelf-stand">
                        <Cover item={l} kicker={up(label("kind", l.kind))} style={{ height: size.h, aspectRatio: size.r }} />
                      </div>
                      <div className="shelf-plank" aria-hidden="true" />
                      <div className="shelf-info">
                        <p className="k mono">{up(label("kind", l.kind))}{status(l) && ` · ${status(l)}`}</p>
                        <h4>{l.title}</h4>
                        {l.author && <p className="by">{l.author}</p>}
                        {l.date && <p className="d">{dateLine(l)}</p>}
                      </div>
                    </>
                  );
                  return l.link ? (
                    <a key={l.id} className="shelf-item" href={l.link} target="_blank" rel="noopener noreferrer">{inner}</a>
                  ) : (
                    <article key={l.id} className="shelf-item">{inner}</article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
