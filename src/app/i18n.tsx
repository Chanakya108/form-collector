// English + Kannada for the public website. The admin pages are English only.
// Text typed by the admin (event titles, descriptions…) is shown as typed.
// To change wording, edit the strings below. {name}-style parts are filled in by the code.

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const en = {
  langName: "English",
  "nav.events": "Events",
  "nav.launches": "Launches",
  "nav.register": "Register",

  "hero.badge": "REGISTRATIONS OPEN",
  "hero.title": "Join the Xavi AI Tech ",
  "hero.titleMark": "community.",
  "hero.sub": "Register in a minute. You get the community group link straight away, plus first word on workshops, meetups and new launches.",
  "hero.step1": "Fill the form",
  "hero.step2": "Join the group",
  "hero.step3": "Come to events",
  "hero.next": "NEXT EVENT",

  "count.today": "TODAY",
  "count.tomorrow": "TOMORROW",
  "count.days": "{n} DAYS TO GO",

  "form.kicker": "REGISTRATION",
  "form.title": "Your details",
  "form.required": "* Required",
  "form.name": "Full name *",
  "form.namePh": "e.g. Priya Shinde",
  "form.phone": "Mobile number *",
  "form.phonePh": "10-digit number",
  "form.email": "Email",
  "form.optional": "(optional)",
  "form.address": "ADDRESS",
  "form.street": "House, street or village *",
  "form.streetPh": "e.g. Plot 12, Shivaji Nagar",
  "form.state": "State *",
  "form.district": "District *",
  "form.taluka": "Taluka / Tehsil *",
  "form.select": "Select",
  "form.addrHint": "Pick your state first — the district and taluka lists fill in for you.",
  "form.photo": "Photo",
  "form.photoAdd": "Add a photo of yourself",
  "form.photoHint": "JPG or PNG",
  "form.browse": "Browse",
  "form.change": "Change",
  "form.remove": "Remove photo",
  "form.submit": "Register",
  "form.sending": "Sending…",
  "form.privacy": "Your details are only seen by the Xavi AI Tech team.",

  "err.name": "Please enter your name.",
  "err.phone": "Enter a 10-digit mobile number.",
  "err.email": "That email doesn't look right.",
  "err.street": "Please enter your street or village.",
  "err.state": "Pick a state.",
  "err.district": "Pick a district.",
  "err.taluka": "Pick a taluka.",
  "err.photo": "Please choose a photo (JPG or PNG).",
  "err.send": "Couldn't send. Please check your internet and try again.",
  "err.lists": "Couldn't load the address lists. Please check your internet and reload the page.",

  "ok.kicker": "REGISTRATION RECEIVED",
  "ok.title": "You're in, {name}.",
  "ok.saved": "We've saved your details.",
  "ok.updated": "We've updated your details.",
  "ok.lastStep": "One last step — join the community group so you never miss an event update.",
  "ok.seeEvents": "See upcoming events",
  "ok.again": "Register someone else",

  "join.kicker": "STEP 2 · JOIN THE GROUP",
  "join.wa": "Join on WhatsApp",
  "join.tg": "Join on Telegram",
  "join.soon": "The group link will be shared here soon.",
  "join.otherPhone": "Joining from another phone? Scan this code with its camera.",
  "join.qrAlt": "QR code to join the community group",
  "join.defaultMsg": "Scan with your phone camera — or, if you are on your phone already, just tap.",

  "ev.kicker": "UPCOMING EVENTS",
  "ev.title": "Mark your calendar.",
  "ev.sub": "Workshops, meetups and showcases near you. New dates show up here first.",
  "ev.featured": "FEATURED",
  "ev.addCal": "Add to calendar",
  "ev.directions": "Get directions",
  "ev.none": "No upcoming events right now — new dates will show up here first.",
  "type.Workshop": "Workshop",
  "type.Meetup": "Meetup",
  "type.Online": "Online",
  "type.Showcase": "Showcase",
  "type.Launch": "Launch",

  "la.kicker": "NEW LAUNCHES",
  "la.title": "Fresh off the press.",
  "la.sub": "Books, magazines and articles launched by the Xavi AI Tech community.",
  "la.spotlight": "SPOTLIGHT",
  "la.readMore": "Read more",
  "la.shelf": "On the shelf",
  "la.all": "All",
  "la.books": "Books",
  "la.magazines": "Magazines",
  "la.articles": "Articles",
  "kind.Book": "Book",
  "kind.Magazine": "Magazine",
  "kind.Article": "Article",
  "la.outNow": "OUT NOW",
  "la.soon": "SOON",
  "la.launched": "Launched {date}",
  "la.launching": "Launching {date}",
  "la.none": "New launches will appear here soon.",
  "la.noneKind": "Nothing in this category yet.",

  "ft.cta": "Not registered yet?",
  "ft.ctaSub": "It takes a minute.",
  "ft.ctaBtn": "Register now",
  "ft.tagline": "Bringing people together to learn, build and launch with AI.",
  "ft.explore": "EXPLORE",
  "ft.upcoming": "Upcoming events",
  "ft.newLaunches": "New launches",
  "ft.contact": "CONTACT",
  "ft.follow": "FOLLOW",
  "ft.rights": "© {year} Xavi AI Tech. All rights reserved.",
  "ft.admin": "Admin login",
};

type Key = keyof typeof en;

const kn: Record<Key, string> = {
  langName: "ಕನ್ನಡ",
  "nav.events": "ಕಾರ್ಯಕ್ರಮಗಳು",
  "nav.launches": "ಬಿಡುಗಡೆಗಳು",
  "nav.register": "ನೋಂದಾಯಿಸಿ",

  "hero.badge": "ನೋಂದಣಿ ಆರಂಭವಾಗಿದೆ",
  "hero.title": "Xavi AI Tech ",
  "hero.titleMark": "ಸಮುದಾಯಕ್ಕೆ ಸೇರಿ.",
  "hero.sub": "ಒಂದು ನಿಮಿಷದಲ್ಲಿ ನೋಂದಾಯಿಸಿ. ಸಮುದಾಯ ಗುಂಪಿನ ಲಿಂಕ್ ತಕ್ಷಣ ಸಿಗುತ್ತದೆ. ಕಾರ್ಯಾಗಾರಗಳು, ಸಭೆಗಳು ಮತ್ತು ಹೊಸ ಬಿಡುಗಡೆಗಳ ಮಾಹಿತಿಯೂ ನಿಮಗೆ ಮೊದಲು ತಲುಪುತ್ತದೆ.",
  "hero.step1": "ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ",
  "hero.step2": "ಗುಂಪಿಗೆ ಸೇರಿ",
  "hero.step3": "ಕಾರ್ಯಕ್ರಮಗಳಿಗೆ ಬನ್ನಿ",
  "hero.next": "ಮುಂದಿನ ಕಾರ್ಯಕ್ರಮ",

  "count.today": "ಇಂದು",
  "count.tomorrow": "ನಾಳೆ",
  "count.days": "{n} ದಿನ ಬಾಕಿ",

  "form.kicker": "ನೋಂದಣಿ",
  "form.title": "ನಿಮ್ಮ ವಿವರಗಳು",
  "form.required": "* ಕಡ್ಡಾಯ",
  "form.name": "ಪೂರ್ಣ ಹೆಸರು *",
  "form.namePh": "ಉದಾ: ಪ್ರಿಯಾ ಶಿಂಧೆ",
  "form.phone": "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ *",
  "form.phonePh": "10 ಅಂಕಿಯ ಸಂಖ್ಯೆ",
  "form.email": "ಇಮೇಲ್",
  "form.optional": "(ಐಚ್ಛಿಕ)",
  "form.address": "ವಿಳಾಸ",
  "form.street": "ಮನೆ, ರಸ್ತೆ ಅಥವಾ ಗ್ರಾಮ *",
  "form.streetPh": "ಉದಾ: ಪ್ಲಾಟ್ 12, ಶಿವಾಜಿ ನಗರ",
  "form.state": "ರಾಜ್ಯ *",
  "form.district": "ಜಿಲ್ಲೆ *",
  "form.taluka": "ತಾಲೂಕು / ತಹಸಿಲ್ *",
  "form.select": "ಆಯ್ಕೆಮಾಡಿ",
  "form.addrHint": "ಮೊದಲು ನಿಮ್ಮ ರಾಜ್ಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ — ಜಿಲ್ಲೆ ಮತ್ತು ತಾಲೂಕುಗಳ ಪಟ್ಟಿ ತಾನಾಗಿಯೇ ಬರುತ್ತದೆ.",
  "form.photo": "ಫೋಟೋ",
  "form.photoAdd": "ನಿಮ್ಮ ಫೋಟೋ ಸೇರಿಸಿ",
  "form.photoHint": "JPG ಅಥವಾ PNG",
  "form.browse": "ಆಯ್ಕೆಮಾಡಿ",
  "form.change": "ಬದಲಿಸಿ",
  "form.remove": "ಫೋಟೋ ತೆಗೆದುಹಾಕಿ",
  "form.submit": "ನೋಂದಾಯಿಸಿ",
  "form.sending": "ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ…",
  "form.privacy": "ನಿಮ್ಮ ವಿವರಗಳನ್ನು Xavi AI Tech ತಂಡ ಮಾತ್ರ ನೋಡುತ್ತದೆ.",

  "err.name": "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.",
  "err.phone": "10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",
  "err.email": "ಈ ಇಮೇಲ್ ವಿಳಾಸ ಸರಿಯಾಗಿಲ್ಲ.",
  "err.street": "ದಯವಿಟ್ಟು ನಿಮ್ಮ ರಸ್ತೆ ಅಥವಾ ಗ್ರಾಮವನ್ನು ನಮೂದಿಸಿ.",
  "err.state": "ರಾಜ್ಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  "err.district": "ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  "err.taluka": "ತಾಲೂಕನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  "err.photo": "ದಯವಿಟ್ಟು ಫೋಟೋ (JPG ಅಥವಾ PNG) ಆಯ್ಕೆಮಾಡಿ.",
  "err.send": "ಕಳುಹಿಸಲು ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "err.lists": "ವಿಳಾಸ ಪಟ್ಟಿಗಳು ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ, ಪುಟವನ್ನು ರಿಫ್ರೆಶ್ ಮಾಡಿ.",

  "ok.kicker": "ನೋಂದಣಿ ಸ್ವೀಕರಿಸಲಾಗಿದೆ",
  "ok.title": "ಸ್ವಾಗತ, {name}!",
  "ok.saved": "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.",
  "ok.updated": "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ನವೀಕರಿಸಲಾಗಿದೆ.",
  "ok.lastStep": "ಇನ್ನೊಂದೇ ಹೆಜ್ಜೆ — ಯಾವುದೇ ಕಾರ್ಯಕ್ರಮದ ಮಾಹಿತಿ ತಪ್ಪಿಸಿಕೊಳ್ಳದಂತೆ ಸಮುದಾಯ ಗುಂಪಿಗೆ ಸೇರಿ.",
  "ok.seeEvents": "ಮುಂಬರುವ ಕಾರ್ಯಕ್ರಮಗಳನ್ನು ನೋಡಿ",
  "ok.again": "ಇನ್ನೊಬ್ಬರನ್ನು ನೋಂದಾಯಿಸಿ",

  "join.kicker": "ಹಂತ 2 · ಗುಂಪಿಗೆ ಸೇರಿ",
  "join.wa": "WhatsApp ಗುಂಪಿಗೆ ಸೇರಿ",
  "join.tg": "Telegram ಗುಂಪಿಗೆ ಸೇರಿ",
  "join.soon": "ಗುಂಪಿನ ಲಿಂಕ್ ಶೀಘ್ರದಲ್ಲೇ ಇಲ್ಲಿ ಲಭ್ಯವಾಗುತ್ತದೆ.",
  "join.otherPhone": "ಬೇರೆ ಫೋನ್‌ನಿಂದ ಸೇರುತ್ತಿದ್ದೀರಾ? ಆ ಫೋನ್‌ನ ಕ್ಯಾಮೆರಾದಿಂದ ಈ ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.",
  "join.qrAlt": "ಸಮುದಾಯ ಗುಂಪಿಗೆ ಸೇರಲು QR ಕೋಡ್",
  "join.defaultMsg": "ನಿಮ್ಮ ಫೋನ್ ಕ್ಯಾಮೆರಾದಿಂದ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ — ಈಗಾಗಲೇ ಫೋನ್‌ನಲ್ಲಿ ನೋಡುತ್ತಿದ್ದರೆ, ಬಟನ್ ಒತ್ತಿದರೆ ಸಾಕು.",

  "ev.kicker": "ಮುಂಬರುವ ಕಾರ್ಯಕ್ರಮಗಳು",
  "ev.title": "ದಿನಾಂಕ ಗುರುತು ಮಾಡಿಕೊಳ್ಳಿ.",
  "ev.sub": "ನಿಮ್ಮ ಹತ್ತಿರದ ಕಾರ್ಯಾಗಾರಗಳು, ಸಭೆಗಳು ಮತ್ತು ಪ್ರದರ್ಶನಗಳು. ಹೊಸ ದಿನಾಂಕಗಳು ಮೊದಲು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.",
  "ev.featured": "ವಿಶೇಷ",
  "ev.addCal": "ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ",
  "ev.directions": "ದಾರಿ ನೋಡಿ",
  "ev.none": "ಸದ್ಯಕ್ಕೆ ಯಾವುದೇ ಮುಂಬರುವ ಕಾರ್ಯಕ್ರಮಗಳಿಲ್ಲ — ಹೊಸ ದಿನಾಂಕಗಳು ಮೊದಲು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.",
  "type.Workshop": "ಕಾರ್ಯಾಗಾರ",
  "type.Meetup": "ಸಭೆ",
  "type.Online": "ಆನ್‌ಲೈನ್",
  "type.Showcase": "ಪ್ರದರ್ಶನ",
  "type.Launch": "ಬಿಡುಗಡೆ",

  "la.kicker": "ಹೊಸ ಬಿಡುಗಡೆಗಳು",
  "la.title": "ಈಗಷ್ಟೇ ಪ್ರಕಟವಾದವು.",
  "la.sub": "Xavi AI Tech ಸಮುದಾಯ ಬಿಡುಗಡೆ ಮಾಡಿದ ಪುಸ್ತಕಗಳು, ನಿಯತಕಾಲಿಕೆಗಳು ಮತ್ತು ಲೇಖನಗಳು.",
  "la.spotlight": "ವಿಶೇಷ ಆಕರ್ಷಣೆ",
  "la.readMore": "ಇನ್ನಷ್ಟು ಓದಿ",
  "la.shelf": "ಕಪಾಟಿನಲ್ಲಿ",
  "la.all": "ಎಲ್ಲಾ",
  "la.books": "ಪುಸ್ತಕಗಳು",
  "la.magazines": "ನಿಯತಕಾಲಿಕೆಗಳು",
  "la.articles": "ಲೇಖನಗಳು",
  "kind.Book": "ಪುಸ್ತಕ",
  "kind.Magazine": "ನಿಯತಕಾಲಿಕೆ",
  "kind.Article": "ಲೇಖನ",
  "la.outNow": "ಈಗ ಲಭ್ಯ",
  "la.soon": "ಶೀಘ್ರದಲ್ಲೇ",
  "la.launched": "{date} ರಂದು ಬಿಡುಗಡೆಯಾಗಿದೆ",
  "la.launching": "{date} ರಂದು ಬಿಡುಗಡೆಯಾಗಲಿದೆ",
  "la.none": "ಹೊಸ ಬಿಡುಗಡೆಗಳು ಶೀಘ್ರದಲ್ಲೇ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.",
  "la.noneKind": "ಈ ವಿಭಾಗದಲ್ಲಿ ಇನ್ನೂ ಏನೂ ಇಲ್ಲ.",

  "ft.cta": "ಇನ್ನೂ ನೋಂದಾಯಿಸಿಲ್ಲವೇ?",
  "ft.ctaSub": "ಒಂದೇ ನಿಮಿಷ ಸಾಕು.",
  "ft.ctaBtn": "ಈಗಲೇ ನೋಂದಾಯಿಸಿ",
  "ft.tagline": "AI ಬಳಸಿ ಕಲಿಯಲು, ಹೊಸದನ್ನು ನಿರ್ಮಿಸಲು ಮತ್ತು ಬಿಡುಗಡೆ ಮಾಡಲು ಜನರನ್ನು ಒಂದುಗೂಡಿಸುತ್ತಿದ್ದೇವೆ.",
  "ft.explore": "ಅನ್ವೇಷಿಸಿ",
  "ft.upcoming": "ಮುಂಬರುವ ಕಾರ್ಯಕ್ರಮಗಳು",
  "ft.newLaunches": "ಹೊಸ ಬಿಡುಗಡೆಗಳು",
  "ft.contact": "ಸಂಪರ್ಕ",
  "ft.follow": "ಫಾಲೋ ಮಾಡಿ",
  "ft.rights": "© {year} Xavi AI Tech. ಎಲ್ಲ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.",
  "ft.admin": "ನಿರ್ವಾಹಕ ಲಾಗಿನ್",
};

export type Lang = "en" | "kn";
const DICTS: Record<Lang, Record<Key, string>> = { en, kn };
const LOCALES: Record<Lang, string> = { en: "en-IN", kn: "kn-IN" };

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  locale: string;
  t: (key: Key, vars?: Record<string, string | number>) => string;
}

const Ctx = createContext<LangCtx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      return localStorage.getItem("lang") === "kn" ? "kn" : "en";
    } catch {
      return "en"; // storage blocked (e.g. some private modes)
    }
  });
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = (l: Lang) => {
    try {
      localStorage.setItem("lang", l);
    } catch {
      /* not remembered, still switches */
    }
    setLangState(l);
  };
  const t: LangCtx["t"] = (key, vars) => {
    let s = DICTS[lang][key] ?? en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
    return s;
  };
  return <Ctx.Provider value={{ lang, setLang, locale: LOCALES[lang], t }}>{children}</Ctx.Provider>;
}

export function useLang() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useLang must be used inside <LangProvider>");
  return c;
}

/** Translate admin-chosen values like "Workshop" / "Book"; unknown values are shown as-is. */
export function useLabel() {
  const { t } = useLang();
  return (prefix: "type" | "kind", value: string) => {
    const key = `${prefix}.${value}` as Key;
    return key in en ? t(key) : value;
  };
}
