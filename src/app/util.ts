import QRCode from "qrcode";
import { MAX_UPLOAD_BYTES } from "../shared/types";

// ---------- Images ----------

const OK_TYPES = ["image/jpeg", "image/png", "image/webp"];

/**
 * Shrinks a photo in the browser before upload (phone photos are often 5–10 MB).
 * Returns a JPEG no wider/taller than `max` px. Throws if the file is not an image.
 */
export async function shrinkImage(file: File, max = 1600): Promise<File> {
  if (!file.type.startsWith("image/")) throw new Error("not-image");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    // Formats the browser can't draw (e.g. some HEIC files): send as-is if the server accepts it.
    if (OK_TYPES.includes(file.type) && file.size <= MAX_UPLOAD_BYTES) return file;
    throw new Error("not-image");
  }
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size <= 1024 * 1024 && OK_TYPES.includes(file.type)) return file; // already small
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#FFFFFF"; // transparent PNGs get a white background
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
  if (!blob) throw new Error("not-image");
  return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}

// ---------- QR ----------

/** QR code for a link, as an SVG data URL. */
export async function qrDataUrl(text: string): Promise<string> {
  const svg = await QRCode.toString(text, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#0F1115", light: "#FFFFFF" } });
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// ---------- Dates ----------

/** "2026-12-19" → Date at local midnight (no timezone shift). */
export const parseDay = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, (m || 1) - 1, day || 1);
};

export const todayStr = () => {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
};

/** Whole days from today until the date (0 = today). */
export const daysUntil = (d: string) => Math.round((parseDay(d).getTime() - parseDay(todayStr()).getTime()) / 86400000);

export function fmt(d: string, locale: string, opts: Intl.DateTimeFormatOptions) {
  if (!d) return "";
  return new Intl.DateTimeFormat(locale, opts).format(parseDay(d));
}

// ---------- Address data (public/geo, built by scripts/build-geo.mjs) ----------

export interface GeoState { name: string; slug: string }
export type GeoDistricts = Record<string, string[]>;

let statesCache: Promise<GeoState[]> | null = null;
const districtCache = new Map<string, Promise<GeoDistricts>>();

const getJson = async <T,>(url: string): Promise<T> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
};

// A failed download is not cached, so the next try fetches again.
export function loadStates(): Promise<GeoState[]> {
  statesCache ??= getJson<GeoState[]>("/geo/index.json").catch((e) => { statesCache = null; throw e; });
  return statesCache;
}

export function loadDistricts(slug: string): Promise<GeoDistricts> {
  if (!districtCache.has(slug)) {
    districtCache.set(slug, getJson<GeoDistricts>(`/geo/${slug}.json`).catch((e) => { districtCache.delete(slug); throw e; }));
  }
  return districtCache.get(slug)!;
}

// ---------- Misc ----------

/** Cover colours used when an event or launch has no image (from the design). */
export const PALETTE = [
  { bg: "#2E3BF0", fg: "#D6F84C", ring: "rgba(214, 248, 76, 0.5)" },
  { bg: "#D6F84C", fg: "#0F1115", ring: "rgba(15, 17, 21, 0.35)" },
  { bg: "#F2EEE3", fg: "#0F1115", ring: "rgba(46, 59, 240, 0.45)" },
  { bg: "#8C93FF", fg: "#0F1115", ring: "rgba(15, 17, 21, 0.35)" },
  { bg: "#0F1115", fg: "#FFFFFF", ring: "rgba(214, 248, 76, 0.5)" },
];
export const colorFor = (id: number) => PALETTE[id % PALETTE.length];

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
