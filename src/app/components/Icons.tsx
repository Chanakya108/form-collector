// Line icons from the design.
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement> & { size?: number; color?: string };
const base = ({ size = 20, color = "currentColor", ...rest }: P) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color,
  strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, ...rest,
});

export const Arrow = (p: P) => <svg {...base(p)} strokeWidth={2}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
export const Calendar = (p: P) => <svg {...base(p)}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>;
export const Clock = (p: P) => <svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
export const Pin = (p: P) => <svg {...base(p)}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>;
export const Camera = (p: P) => <svg {...base(p)}><path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>;
export const Check = (p: P) => <svg {...base(p)} strokeWidth={2.6}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>;
export const Chevron = (p: P) => <svg {...base(p)} strokeWidth={2.2}><path d="M6 9l6 6 6-6" /></svg>;
export const WhatsApp = (p: P) => <svg {...base(p)} strokeWidth={2}><path d="M4 20l1.4-4A8 8 0 1 1 8.2 18.7z" /><path d="M9 9.5c.3 2 1.8 3.8 4 4.6l1.2-1.2 2 1-.4 1.6c-3.8.2-7.4-3.3-7.4-7.2l1.6-.4 1 2z" /></svg>;
export const Telegram = (p: P) => <svg {...base(p)} strokeWidth={2}><path d="M21 4L3 11l6 2.3L11.5 20l3.2-4.6L19 18z" /><path d="M9 13.3L21 4" /></svg>;
export const People = (p: P) => <svg {...base(p)}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.6 3.3-5.5 6.5-5.5s5.9 1.9 6.5 5.5" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2 .7 3.2 2.5 3.5 5.4" /></svg>;
export const QrIcon = (p: P) => <svg {...base(p)}><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 17h3v4" /></svg>;
export const External = (p: P) => <svg {...base(p)}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>;
export const Trash = (p: P) => <svg {...base(p)}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>;
export const Download = (p: P) => <svg {...base(p)}><path d="M12 4v11M7 10l5 5 5-5M4 20h16" /></svg>;
export const Upload = (p: P) => <svg {...base(p)}><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></svg>;
export const Plus = (p: P) => <svg {...base(p)} strokeWidth={2.2}><path d="M12 5v14M5 12h14" /></svg>;
export const Logout = (p: P) => <svg {...base(p)}><path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3" /></svg>;
