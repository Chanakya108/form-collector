// The registration form card. After a successful submit it turns into the
// "You're in" message + the group link and QR.

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { RegisterResult } from "../../shared/types";
import { api, ApiError } from "../api";
import { useLang } from "../i18n";
import { loadDistricts, loadStates, shrinkImage, type GeoDistricts, type GeoState } from "../util";
import { Arrow, Camera, Check, Chevron } from "./Icons";
import JoinCard from "./JoinCard";

type Field = "name" | "phone" | "email" | "street" | "state" | "district" | "taluka";
const EMPTY = { name: "", phone: "", email: "", street: "", state: "", district: "", taluka: "" };

export default function RegisterForm() {
  const { t } = useLang();
  const [v, setV] = useState(EMPTY);
  const [errs, setErrs] = useState<Partial<Record<Field | "photo", boolean>>>({});
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const [sending, setSending] = useState(false);
  const [alert, setAlert] = useState("");
  const [result, setResult] = useState<(RegisterResult & { firstName: string }) | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const hp = useRef<HTMLInputElement>(null);

  // Address lists
  const [states, setStates] = useState<GeoState[]>([]);
  const [districts, setDistricts] = useState<GeoDistricts>({});
  const [geoFailed, setGeoFailed] = useState(false);
  useEffect(() => {
    loadStates().then(setStates).catch(() => setGeoFailed(true));
  }, []);
  useEffect(() => {
    let live = true; // ignore a slow answer for a state the visitor has already changed
    const st = states.find((s) => s.name === v.state);
    setDistricts({});
    if (st) {
      loadDistricts(st.slug)
        .then((d) => { if (live) { setDistricts(d); setGeoFailed(false); } })
        .catch(() => live && setGeoFailed(true));
    }
    return () => { live = false; };
  }, [v.state, states]);
  const districtNames = Object.keys(districts);
  const talukas = districts[v.district] ?? [];

  useEffect(() => () => { if (photoUrl) URL.revokeObjectURL(photoUrl); }, [photoUrl]);

  const set = (k: Field) => (e: { target: { value: string } }) => {
    let val = e.target.value;
    if (k === "phone") {
      // Pasted "+91 98450 12345" or "098450 12345" → "9845012345"
      const digits = val.replace(/\D/g, "");
      val = (digits.length > 10 ? digits.replace(/^(91|0)/, "") : digits).slice(0, 10);
    }
    setV((s) => ({
      ...s,
      [k]: val,
      ...(k === "state" ? { district: "", taluka: "" } : {}),
      ...(k === "district" ? { taluka: "" } : {}),
    }));
    setErrs((s) => ({ ...s, [k]: false }));
  };

  const onPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const small = await shrinkImage(file);
      setPhoto(small);
      setPhotoUrl(URL.createObjectURL(small));
      setErrs((s) => ({ ...s, photo: false }));
    } catch {
      setErrs((s) => ({ ...s, photo: true }));
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoUrl("");
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setAlert("");
    const bad = {
      name: !v.name.trim(),
      phone: !/^[6-9]\d{9}$/.test(v.phone),
      email: !!v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim()),
      street: !v.street.trim(),
      state: !v.state,
      district: !v.district,
      taluka: !v.taluka,
    };
    if (Object.values(bad).some(Boolean)) {
      setErrs(bad);
      const first = (Object.keys(bad) as Field[]).find((k) => bad[k]);
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    const fd = new FormData();
    for (const [k, val] of Object.entries(v)) fd.append(k, val.trim());
    if (photo) fd.append("photo", photo);
    fd.append("website", hp.current?.value ?? "");
    setSending(true);
    try {
      const res = await api.post<RegisterResult>("/api/register", fd);
      setResult({ ...res, firstName: v.name.trim().split(/\s+/)[0] });
      requestAnimationFrame(() => card.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      setAlert(err instanceof ApiError && err.status === 400 ? err.message : t("err.send"));
    } finally {
      setSending(false);
    }
  };

  const again = () => {
    setV(EMPTY);
    removePhoto();
    setErrs({});
    setResult(null);
  };

  const err = (k: Field, msg: string) => errs[k] ? <p className="field-err" id={`e-${k}`}>{msg}</p> : null;
  const aria = (k: Field) => ({ "aria-invalid": !!errs[k], "aria-describedby": errs[k] ? `e-${k}` : undefined });

  if (result) {
    return (
      <div className="form-card" ref={card}>
        <div className="success" role="status">
          <div className="success-head">
            <span className="tick" aria-hidden="true"><Check size={30} color="#0F1115" /></span>
            <div>
              <p className="kicker mono">{t("ok.kicker")}</p>
              <h2>{t("ok.title", { name: result.firstName })}</h2>
            </div>
          </div>
          <p>{t(result.updated ? "ok.updated" : "ok.saved")} {t("ok.lastStep")}</p>
          <JoinCard
            group={result.group}
            labels={{ kicker: t("join.kicker"), wa: t("join.wa"), tg: t("join.tg"), soon: t("join.soon"), otherPhone: t("join.otherPhone"), qrAlt: t("join.qrAlt"), defaultMsg: t("join.defaultMsg") }}
          />
          <div className="success-foot">
            <a href="#events">{t("ok.seeEvents")}</a>
            <button type="button" className="small-btn" onClick={again}>{t("ok.again")}</button>
          </div>
        </div>
      </div>
    );
  }

  const Select = ({ k, label, options, disabled }: { k: Field; label: string; options: string[]; disabled?: boolean }) => (
    <div>
      <label className="label" htmlFor={`f-${k}`}>{label}</label>
      <div className="select-wrap">
        <select id={`f-${k}`} className={`input${errs[k] ? " bad" : ""}`} value={v[k]} onChange={set(k)} disabled={disabled} aria-required="true" {...aria(k)}>
          <option value="">{t("form.select")}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <Chevron size={16} color="#4E5159" />
      </div>
      {err(k, t(`err.${k}` as "err.state"))}
    </div>
  );

  return (
    <div className="form-card" ref={card}>
      <form className="reg-form" onSubmit={submit} noValidate aria-label={t("form.kicker")}>
        <div className="form-head">
          <div>
            <p className="kicker mono">{t("form.kicker")}</p>
            <h2>{t("form.title")}</h2>
          </div>
          <p>{t("form.required")}</p>
        </div>

        <div>
          <label className="label" htmlFor="f-name">{t("form.name")}</label>
          <input id="f-name" className={`input${errs.name ? " bad" : ""}`} type="text" autoComplete="name" placeholder={t("form.namePh")} value={v.name} onChange={set("name")} maxLength={100} aria-required="true" {...aria("name")} />
          {err("name", t("err.name"))}
        </div>

        <div className="grid-2">
          <div>
            <label className="label" htmlFor="f-phone">{t("form.phone")}</label>
            <div className="phone-row">
              <span className="phone-prefix">+91</span>
              <input id="f-phone" className={`input${errs.phone ? " bad" : ""}`} type="tel" inputMode="numeric" autoComplete="tel-national" placeholder={t("form.phonePh")} value={v.phone} onChange={set("phone")} aria-required="true" {...aria("phone")} />
            </div>
            {err("phone", t("err.phone"))}
          </div>
          <div>
            <label className="label" htmlFor="f-email">{t("form.email")} <em>{t("form.optional")}</em></label>
            <input id="f-email" className={`input${errs.email ? " bad" : ""}`} type="email" autoComplete="email" placeholder="you@example.com" value={v.email} onChange={set("email")} maxLength={200} {...aria("email")} />
            {err("email", t("err.email"))}
          </div>
        </div>

        <div className="divider mono">{t("form.address")}</div>

        <div>
          <label className="label" htmlFor="f-street">{t("form.street")}</label>
          <input id="f-street" className={`input${errs.street ? " bad" : ""}`} type="text" autoComplete="address-line1" placeholder={t("form.streetPh")} value={v.street} onChange={set("street")} maxLength={200} aria-required="true" {...aria("street")} />
          {err("street", t("err.street"))}
        </div>

        <div className="grid-3">
          {Select({ k: "state", label: t("form.state"), options: states.map((s) => s.name) })}
          {Select({ k: "district", label: t("form.district"), options: districtNames, disabled: !districtNames.length })}
          {Select({ k: "taluka", label: t("form.taluka"), options: talukas, disabled: !talukas.length })}
        </div>
        {geoFailed ? <p className="field-err" role="alert">{t("err.lists")}</p> : <p className="hint">{t("form.addrHint")}</p>}

        <div>
          <p className="label" style={{ margin: "0 0 8px" }}>{t("form.photo")} <em>{t("form.optional")}</em></p>
          <label className="drop">
            <input type="file" accept="image/*" onChange={onPhoto} />
            {photoUrl ? (
              <img className="drop-thumb" src={photoUrl} alt="" />
            ) : (
              <span className="drop-thumb" aria-hidden="true"><Camera size={22} color="#2A2D33" /></span>
            )}
            <span className="drop-text">
              <b>{photo ? photo.name : t("form.photoAdd")}</b>
              <span>{t("form.photoHint")}</span>
            </span>
            <span className="drop-btn">{photo ? t("form.change") : t("form.browse")}</span>
          </label>
          {photo && <button type="button" className="link-btn" onClick={removePhoto}>{t("form.remove")}</button>}
          {errs.photo && <p className="field-err">{t("err.photo")}</p>}
        </div>

        {/* Spam trap: hidden from people, bots fill it in. */}
        <div className="hp" aria-hidden="true">
          <label>Website <input ref={hp} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>

        {alert && <p className="form-alert" role="alert">{alert}</p>}

        <button type="submit" className="submit" disabled={sending}>
          {sending ? t("form.sending") : t("form.submit")}
          <i aria-hidden="true"><Arrow size={20} color="#0F1115" /></i>
        </button>
        <p className="privacy">{t("form.privacy")}</p>
      </form>
    </div>
  );
}
