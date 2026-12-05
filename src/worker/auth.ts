// One admin, one password. After a correct password the browser gets a signed,
// HttpOnly cookie that is valid for 7 days. Nothing about the session is stored
// in the database: the cookie carries its expiry time plus an HMAC signature.
// Changing ADMIN_PASSWORD or SESSION_SECRET logs everyone out.

import type { Context, MiddlewareHandler } from "hono";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";

export type AppEnv = { Bindings: Env };

const COOKIE = "xavi_admin";
const MAX_AGE = 7 * 24 * 60 * 60; // seconds

const enc = new TextEncoder();

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

// Compare two strings without leaking how many characters matched.
async function safeEqual(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  return crypto.subtle.timingSafeEqual(ha, hb);
}

function secrets(env: Env) {
  if (!env.ADMIN_PASSWORD || !env.SESSION_SECRET) {
    throw new Error("ADMIN_PASSWORD and SESSION_SECRET must be set (see README.md).");
  }
  // The password is part of the signing key, so changing it logs out every open session.
  return { password: env.ADMIN_PASSWORD, secret: `${env.SESSION_SECRET}:${env.ADMIN_PASSWORD}` };
}

export async function checkPassword(env: Env, given: string): Promise<boolean> {
  return safeEqual(given, secrets(env).password);
}

export async function startSession(c: Context<AppEnv>) {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  const sig = await hmac(secrets(c.env).secret, exp);
  setCookie(c, COOKIE, `${exp}.${sig}`, {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === "https:",
    sameSite: "Strict",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export function endSession(c: Context<AppEnv>) {
  deleteCookie(c, COOKIE, { path: "/" });
}

export async function isAdmin(c: Context<AppEnv>): Promise<boolean> {
  const value = getCookie(c, COOKIE);
  if (!value) return false;
  const [exp, sig] = value.split(".");
  if (!exp || !sig || Number(exp) * 1000 < Date.now()) return false;
  return safeEqual(sig, await hmac(secrets(c.env).secret, exp));
}

export const requireAdmin: MiddlewareHandler<AppEnv> = async (c, next) => {
  if (!(await isAdmin(c))) return c.json({ error: "Please log in." }, 401);
  await next();
};
