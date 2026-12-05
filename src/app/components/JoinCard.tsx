// "Step 2 · Join the group" — QR + WhatsApp / Telegram buttons.
// Used on the website after registering, and as the live preview in admin.

import { useEffect, useState } from "react";
import { DEFAULT_GROUP, type GroupSettings } from "../../shared/types";
import { qrDataUrl } from "../util";
import { Telegram, WhatsApp } from "./Icons";

export interface JoinLabels {
  kicker: string;
  wa: string;
  tg: string;
  soon: string;
  otherPhone: string;
  qrAlt: string;
  /** Shown in place of the built-in default message, so it can be translated. */
  defaultMsg?: string;
}

export const EN_JOIN_LABELS: JoinLabels = {
  kicker: "STEP 2 · JOIN THE GROUP",
  wa: "Join on WhatsApp",
  tg: "Join on Telegram",
  soon: "The group link will be shared here soon.",
  otherPhone: "Joining from another phone? Scan this code with its camera.",
  qrAlt: "QR code to join the community group",
};

/** The link the QR code points to: WhatsApp unless the group is Telegram-only. */
export const mainLink = (g: GroupSettings) => (g.platform === "Telegram" ? g.tgLink : g.waLink);

/** QR image to show: the uploaded one, or one drawn from the link. */
export function useQr(g: GroupSettings, localUpload?: string | null) {
  const link = mainLink(g);
  const [auto, setAuto] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    if (link) qrDataUrl(link).then((u) => live && setAuto(u)).catch(() => live && setAuto(null));
    else setAuto(null);
    return () => {
      live = false;
    };
  }, [link]);
  if (g.qrMode === "upload") return localUpload ?? g.qrImage ?? null;
  return auto;
}

export default function JoinCard({ group, labels, qrOverride, footer }: {
  group: GroupSettings;
  labels: JoinLabels;
  qrOverride?: string | null;
  footer?: React.ReactNode;
}) {
  const qr = useQr(group, qrOverride);
  const showWa = group.platform !== "Telegram" && !!group.waLink;
  const showTg = group.platform !== "WhatsApp" && !!group.tgLink;
  const hasLink = showWa || showTg;

  return (
    <div className="join">
      <div className="join-head">
        <p className="k mono">{labels.kicker}</p>
        <p className="n">{group.groupName}</p>
      </div>
      {hasLink ? (
        <>
          {group.message && (
            <p className="join-msg">{group.message === DEFAULT_GROUP.message && labels.defaultMsg ? labels.defaultMsg : group.message}</p>
          )}
          <div className="join-btns">
            {showWa && (
              <a className="join-btn wa" href={group.waLink} target="_blank" rel="noopener noreferrer">
                <WhatsApp color="#0F1115" /> {labels.wa}
              </a>
            )}
            {showTg && (
              <a className="join-btn tg" href={group.tgLink} target="_blank" rel="noopener noreferrer">
                <Telegram color="#0F1115" /> {labels.tg}
              </a>
            )}
          </div>
          {qr && (
            <div className="join-qr">
              <div className="qr-box">
                <img src={qr} alt={labels.qrAlt} />
              </div>
              <p>{labels.otherPhone}</p>
            </div>
          )}
        </>
      ) : (
        <p className="join-soon">{labels.soon}</p>
      )}
      {footer}
    </div>
  );
}
