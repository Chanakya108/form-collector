// Admin · Group link & QR — what people see right after they register.

import { useEffect, useState } from "react";
import type { GroupSettings, Platform } from "../../shared/types";
import { api, ApiError } from "../api";
import { Check, Telegram, Upload, WhatsApp } from "../components/Icons";
import JoinCard, { EN_JOIN_LABELS, mainLink } from "../components/JoinCard";
import { shrinkImage } from "../util";

const PLATFORMS: { p: Platform; color: string; icon: React.ReactNode }[] = [
  { p: "WhatsApp", color: "#25D366", icon: <WhatsApp size={18} color="#0F1115" /> },
  { p: "Telegram", color: "#2AABEE", icon: <Telegram size={18} color="#0F1115" /> },
  {
    p: "Both", color: "#D6F84C",
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0F1115" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10" /></svg>,
  },
];

export default function Group() {
  const [g, setG] = useState<GroupSettings | null>(null);
  const [qrFile, setQrFile] = useState<File | null>(null);
  const [qrPreview, setQrPreview] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    api.get<GroupSettings>("/api/admin/group").then(setG).catch((e) => setError(e.message));
  }, []);

  if (!g) return error ? <p className="a-error">{error}</p> : <div className="loading">Loading…</div>;

  const set = (patch: Partial<GroupSettings>) => {
    setG({ ...g, ...patch });
    setDirty(true);
    setJustSaved(false);
    setError("");
  };

  const onQr = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const small = await shrinkImage(file, 1200);
      if (qrPreview) URL.revokeObjectURL(qrPreview);
      setQrFile(small);
      setQrPreview(URL.createObjectURL(small));
      set({ qrMode: "upload" });
    } catch {
      setError("Please choose an image file (JPG or PNG).");
    }
  };

  const publish = async () => {
    const fd = new FormData();
    fd.append("platform", g.platform);
    fd.append("groupName", g.groupName);
    fd.append("waLink", g.waLink.trim());
    fd.append("tgLink", g.tgLink.trim());
    fd.append("qrMode", g.qrMode);
    fd.append("message", g.message);
    if (qrFile) fd.append("qr", qrFile);
    setBusy(true);
    setError("");
    try {
      const saved = await api.put<GroupSettings>("/api/admin/group", fd);
      setG(saved);
      setQrFile(null);
      if (qrPreview) URL.revokeObjectURL(qrPreview);
      setQrPreview(null);
      setDirty(false);
      setJustSaved(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't publish. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const showWa = g.platform !== "Telegram";
  const showTg = g.platform !== "WhatsApp";
  const live = !dirty;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Group link &amp; QR code</h1>
          <p>People see this right after they register. Change it whenever your group changes — the website picks it up as soon as you publish.</p>
        </div>
      </div>

      <div className="g-layout">
        <section className="a-card g-form" aria-label="Group settings">
          <div>
            <span className="a-label" id="g-plat">Which app is your group on?</span>
            <div className="plats" role="group" aria-labelledby="g-plat">
              {PLATFORMS.map(({ p, color, icon }) => (
                <button key={p} type="button" className="plat" aria-pressed={g.platform === p} onClick={() => set({ platform: p })}>
                  <i aria-hidden="true" style={{ background: color }}>{icon}</i>
                  <b>{p}</b>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="a-label" htmlFor="g-name">Group name</label>
            <input id="g-name" className="a-input" type="text" value={g.groupName} maxLength={100} onChange={(e) => set({ groupName: e.target.value })} />
          </div>

          {showWa && (
            <div>
              <label className="a-label" htmlFor="g-wa">WhatsApp invite link</label>
              <div className="link-row">
                <input id="g-wa" className="a-input" type="url" placeholder="https://chat.whatsapp.com/…" value={g.waLink} onChange={(e) => set({ waLink: e.target.value })} />
                <a className="a-btn" href={g.waLink || undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!g.waLink}>Test</a>
              </div>
              <p className="a-hint">In WhatsApp: open the group › Invite via link › Copy link.</p>
            </div>
          )}

          {showTg && (
            <div>
              <label className="a-label" htmlFor="g-tg">Telegram invite link</label>
              <div className="link-row">
                <input id="g-tg" className="a-input" type="url" placeholder="https://t.me/…" value={g.tgLink} onChange={(e) => set({ tgLink: e.target.value })} />
                <a className="a-btn" href={g.tgLink || undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!g.tgLink}>Test</a>
              </div>
              <p className="a-hint">In Telegram: open the group › tap its name › Invite link › Copy.</p>
            </div>
          )}

          <div>
            <span className="a-label" id="g-qr">QR code</span>
            <div className="radios" role="radiogroup" aria-labelledby="g-qr">
              {([
                ["auto", "Make it from the link", "We draw the QR for you — always matches the link"],
                ["upload", "Upload my own", "Use the QR image WhatsApp or Telegram gives you"],
              ] as const).map(([mode, label, hint]) => (
                <button key={mode} type="button" role="radio" className="radio" aria-checked={g.qrMode === mode} onClick={() => set({ qrMode: mode })}>
                  <span className="rd" aria-hidden="true"><i /></span>
                  <span><b>{label}</b><small>{hint}</small></span>
                </button>
              ))}
            </div>
            {g.qrMode === "upload" && (
              <label className="img-pick" style={{ marginTop: 10 }}>
                <input type="file" accept="image/*" onChange={onQr} />
                {qrPreview || g.qrImage ? (
                  <img className="pv" src={qrPreview || g.qrImage!} alt="Uploaded QR" style={{ background: "#fff", objectFit: "contain" }} />
                ) : (
                  <span className="pv" aria-hidden="true" style={{ background: "#F1EFE8" }}><Upload size={24} color="#2A2D33" /></span>
                )}
                <span>
                  <b>{qrPreview || g.qrImage ? "Replace QR image" : "Upload QR image"}</b>
                  <small>A screenshot of the group's QR works fine</small>
                </span>
              </label>
            )}
          </div>

          <div>
            <label className="a-label" htmlFor="g-msg">Message under the QR</label>
            <textarea id="g-msg" className="a-input" rows={2} maxLength={300} value={g.message} onChange={(e) => set({ message: e.target.value })} />
          </div>

          {error && <p className="a-error" role="alert">{error}</p>}

          <div className="publish-row">
            <button type="button" className="a-btn dark" onClick={publish} disabled={busy}>{busy ? "Publishing…" : "Publish to website"}</button>
            <span className="a-status" role="status" style={{ color: live ? "#1F7A3A" : "#A15C00" }}>
              {justSaved ? <Check size={16} /> : <i aria-hidden="true" />}
              {live ? (justSaved ? "Published — live on the website" : "Live on the website") : "Unpublished changes"}
            </span>
          </div>
        </section>

        <section className="g-preview" aria-label="Live preview">
          <p>WHAT PEOPLE SEE AFTER REGISTERING</p>
          <div className="pv-card">
            <div className="success-head">
              <span className="tick" aria-hidden="true"><Check size={24} color="#0F1115" /></span>
              <h2 style={{ margin: 0 }}>You're in, Priya.</h2>
            </div>
            <JoinCard
              group={g}
              labels={EN_JOIN_LABELS}
              qrOverride={qrPreview}
              footer={mainLink(g) ? <p className="pv-link">{mainLink(g)}</p> : null}
            />
          </div>
        </section>
      </div>
    </>
  );
}
