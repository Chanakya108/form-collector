// Image storage in R2.
//   public/...  event images, launch covers, uploaded QR  → anyone can view
//   photos/...  visitors' own photos                      → admin only

import { MAX_UPLOAD_BYTES } from "../shared/types";

const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export class UploadError extends Error {}

/** Returns the uploaded image File, or null when the field is empty. Throws UploadError if invalid. */
export function imageFrom(form: FormData, field: string): File | null {
  const v = form.get(field);
  if (!v || typeof v === "string" || v.size === 0) return null;
  if (!TYPES[v.type]) throw new UploadError("Please upload a JPG, PNG or WebP image.");
  if (v.size > MAX_UPLOAD_BYTES) throw new UploadError("Image is too big — the limit is 5 MB.");
  return v;
}

export async function saveImage(bucket: R2Bucket, folder: string, file: File): Promise<string> {
  const key = `${folder}/${crypto.randomUUID()}.${TYPES[file.type]}`;
  await bucket.put(key, file.stream(), { httpMetadata: { contentType: file.type } });
  return key;
}

export async function deleteImage(bucket: R2Bucket, key: string | null | undefined) {
  if (key) await bucket.delete(key);
}

/** URL the website uses for a public image key. */
export const publicUrl = (key: string | null | undefined) => (key ? `/api/files/${key}` : null);

export async function serveImage(bucket: R2Bucket, key: string, isPrivate: boolean): Promise<Response> {
  const obj = await bucket.get(key);
  if (!obj) return new Response("Not found", { status: 404 });
  const headers = new Headers();
  obj.writeHttpMetadata(headers);
  headers.set("etag", obj.httpEtag);
  headers.set("x-content-type-options", "nosniff");
  // Keys are random and never reused, so public images can be cached for a long time.
  headers.set("cache-control", isPrivate ? "private, no-store" : "public, max-age=31536000, immutable");
  return new Response(obj.body, { headers });
}
