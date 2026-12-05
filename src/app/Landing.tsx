// The public website: header, registration (hero), events, launches, footer.

import { useEffect, useState } from "react";
import type { SiteData } from "../shared/types";
import { api } from "./api";
import { useLang } from "./i18n";
import { fmt } from "./util";
import Events, { useCountdown } from "./components/Events";
import Footer from "./components/Footer";
import { Arrow } from "./components/Icons";
import Launches from "./components/Launches";
import { Mark, Wordmark } from "./components/Logo";
import RegisterForm from "./components/RegisterForm";

export default function Landing() {
  const { t, lang, setLang, locale } = useLang();
  const countdown = useCountdown();
  const [data, setData] = useState<SiteData>({ events: [], launches: [] });

  useEffect(() => {
    api.get<SiteData>("/api/site").then(setData).catch(() => {});
  }, []);

  const next = data.events[0];
  const up = (s: string) => s.toLocaleUpperCase(locale);

  return (
    <div id="top">
      <header className="site-header">
        <a href="#top" className="logo" aria-label="Xavi AI Tech — home"><Mark /><Wordmark /></a>
        <nav className="site-nav" aria-label="Main">
          <a className="navlink" href="#events">{t("nav.events")}</a>
          <a className="navlink" href="#launches">{t("nav.launches")}</a>
          <a className="nav-cta" href="#register">{t("nav.register")}</a>
          <div className="lang-toggle" role="group" aria-label="Language">
            <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>English</button>
            <button type="button" aria-pressed={lang === "kn"} onClick={() => setLang("kn")} lang="kn">ಕನ್ನಡ</button>
          </div>
        </nav>
      </header>

      <main>
        <section id="register" className="hero">
          <div className="hero-copy">
            <p className="badge-open mono"><i aria-hidden="true" />{t("hero.badge")}</p>
            <h1>{t("hero.title")}<span className="mark">{t("hero.titleMark")}</span></h1>
            <p className="hero-sub">{t("hero.sub")}</p>
            <ol className="steps">
              <li><b>01</b>{t("hero.step1")}</li>
              <li><b>02</b>{t("hero.step2")}</li>
              <li><b>03</b>{t("hero.step3")}</li>
            </ol>
            {next && (
              <a className="next-card" href="#events">
                <span className="next-date">
                  <small>{up(fmt(next.date, locale, { month: "short" }))}</small>
                  <strong>{fmt(next.date, "en-IN", { day: "2-digit" })}</strong>
                  <small>{up(fmt(next.date, locale, { weekday: "short" }))}</small>
                </span>
                <span className="next-body">
                  <span className="k mono">{t("hero.next")} · {countdown(next.date)}</span>
                  <span className="t">{next.title}</span>
                  {next.place && <span className="p">{next.place}</span>}
                </span>
                <span className="next-arrow" aria-hidden="true"><Arrow size={22} color="#0F1115" /></span>
              </a>
            )}
          </div>
          <RegisterForm />
        </section>

        <Events events={data.events} />
        <Launches launches={data.launches} />
      </main>

      <Footer />
    </div>
  );
}
