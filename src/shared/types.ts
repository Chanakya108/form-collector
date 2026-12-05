// Types shared by the website (src/app) and the API (src/worker).

export type Platform = "WhatsApp" | "Telegram" | "Both";

export interface GroupSettings {
  platform: Platform;
  groupName: string;
  waLink: string;
  tgLink: string;
  qrMode: "auto" | "upload";
  qrImage: string | null; // URL of an uploaded QR image
  message: string;
}

export const DEFAULT_GROUP: GroupSettings = {
  platform: "WhatsApp",
  groupName: "Xavi AI Tech Community",
  waLink: "",
  tgLink: "",
  qrMode: "auto",
  qrImage: null,
  message: "Scan with your phone camera — or, if you are on your phone already, just tap.",
};

export const EVENT_TYPES = ["Workshop", "Meetup", "Online", "Showcase", "Launch"] as const;
export const LAUNCH_KINDS = ["Book", "Magazine", "Article"] as const;

export interface EventItem {
  id: number;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  place: string;
  type: string;
  description: string;
  image: string | null;
  featured: boolean;
}

export interface LaunchItem {
  id: number;
  title: string;
  kind: string;
  date: string; // YYYY-MM-DD or ""
  author: string;
  link: string;
  description: string;
  image: string | null;
  spotlight: boolean;
}

export interface Registration {
  id: number;
  name: string;
  phone: string;
  email: string;
  street: string;
  state: string;
  district: string;
  taluka: string;
  photo: string | null; // admin-only URL
  createdAt: string;
  updatedAt: string;
}

export interface SiteData {
  events: EventItem[]; // upcoming only, soonest first
  launches: LaunchItem[]; // newest first
}

export interface RegisterResult {
  ok: true;
  updated: boolean; // true if this phone number had registered before
  group: GroupSettings;
}

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
