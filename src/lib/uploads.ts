import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Uploaded files are stored on disk in <project>/uploads/<kind>/ (gitignored),
 * served by src/app/uploads/[...path]/route.ts. The DB only stores the public path,
 * e.g. "/uploads/cars/6f1c…c2.webp".
 *
 * Needs a persistent disk (your own server / VPS). Serverless hosts like Vercel
 * discard files written at runtime.
 */
// turbopackIgnore: runtime-only paths, keep the build from tracing the whole project
export const UPLOAD_ROOT = path.resolve(/*turbopackIgnore: true*/ process.env.UPLOAD_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), "uploads"));

export const UPLOAD_KINDS = ["cars", "brands"] as const;
export type UploadKind = (typeof UPLOAD_KINDS)[number];

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  svg: "image/svg+xml",
};

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/svg+xml": "svg",
};

/** Public path regex: /uploads/<kind>/<uuid>.<ext> */
export const UPLOAD_PATH_RE = /^\/uploads\/(cars|brands)\/[0-9a-f-]{36}\.(jpg|jpeg|png|webp|svg)$/;

/** Check magic bytes so a renamed .exe can't pass as an image. */
function sniff(buf: Buffer, mime: string) {
  if (mime === "image/jpeg") return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === "image/png") return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (mime === "image/webp") return buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP";
  if (mime === "image/svg+xml") return /<svg[\s>]/i.test(buf.subarray(0, 2048).toString("utf8"));
  return false;
}

export async function saveUpload(file: File, kind: UploadKind) {
  const ext = EXT_BY_MIME[file.type];
  if (!ext) throw new UploadError("Only JPG, PNG, WebP or SVG images are allowed.");
  if (kind === "cars" && ext === "svg") throw new UploadError("Car photos must be JPG, PNG or WebP.");
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError("Image must be 5 MB or smaller.");

  const buf = Buffer.from(await file.arrayBuffer());
  if (!sniff(buf, file.type)) throw new UploadError("File content doesn't match its image type.");

  const name = `${randomUUID()}.${ext}`;
  const dir = path.join(/*turbopackIgnore: true*/ UPLOAD_ROOT, kind);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(/*turbopackIgnore: true*/ dir, name), buf);
  return `/uploads/${kind}/${name}`;
}

/** Delete a previously uploaded file (ignores paths that aren't ours). */
export async function removeUpload(publicPath: string | null | undefined) {
  if (!publicPath || !UPLOAD_PATH_RE.test(publicPath)) return;
  await unlink(path.join(/*turbopackIgnore: true*/ UPLOAD_ROOT, publicPath.replace(/^\/uploads\//, ""))).catch(() => {});
}

export class UploadError extends Error {}
