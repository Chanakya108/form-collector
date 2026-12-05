import { Link } from "react-router";
import { useLang } from "../i18n";
import { SITE } from "../site-config";
import { Arrow } from "./Icons";
import { Mark, Wordmark } from "./Logo";

export default function Footer() {
  const { t } = useLang();
  const social = SITE.social.filter((s) => s.url);
  const hasContact = SITE.email || SITE.phone || SITE.city;

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="ft-cta">
          <p>{t("ft.cta")} <span>{t("ft.ctaSub")}</span></p>
          <a href="#register">{t("ft.ctaBtn")}<i aria-hidden="true"><Arrow size={18} color="#D6F84C" /></i></a>
        </div>

        <div className="ft-cols">
          <div className="ft-col ft-brand">
            <a href="#top" className="logo" aria-label="Xavi AI Tech — back to top"><Mark dark={false} /><Wordmark /></a>
            <p>{t("ft.tagline")}</p>
          </div>
          <nav className="ft-col" aria-label="Footer">
            <p className="h mono">{t("ft.explore")}</p>
            <a href="#register">{t("nav.register")}</a>
            <a href="#events">{t("ft.upcoming")}</a>
            <a href="#launches">{t("ft.newLaunches")}</a>
          </nav>
          {hasContact && (
            <div className="ft-col">
              <p className="h mono">{t("ft.contact")}</p>
              {SITE.email && <a href={`mailto:${SITE.email}`}>{SITE.email}</a>}
              {SITE.phone && <a href={`tel:${SITE.phone.replace(/\s/g, "")}`}>{SITE.phone}</a>}
              {SITE.city && <p>{SITE.city}</p>}
            </div>
          )}
          {social.length > 0 && (
            <div className="ft-col">
              <p className="h mono">{t("ft.follow")}</p>
              {social.map((s) => <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>)}
            </div>
          )}
        </div>

        <p className="ft-giant" aria-hidden="true">xavi<span>.</span>ai tech</p>

        <div className="ft-bottom">
          <p>{t("ft.rights", { year: new Date().getFullYear() })}</p>
          <Link to="/admin">{t("ft.admin")}</Link>
        </div>
      </div>
    </footer>
  );
}
