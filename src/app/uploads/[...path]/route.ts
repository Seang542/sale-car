import { readFile } from "node:fs/promises";
import path from "node:path";
import { MIME_BY_EXT, UPLOAD_PATH_RE, UPLOAD_ROOT } from "@/lib/uploads";

// GET /uploads/<kind>/<file> — serves uploaded images from disk.
export async function GET(_request: Request, ctx: RouteContext<"/uploads/[...path]">) {
  const { path: parts } = await ctx.params;
  const publicPath = `/uploads/${parts.join("/")}`;
  if (!UPLOAD_PATH_RE.test(publicPath)) return new Response("Not found", { status: 404 });

  const ext = publicPath.split(".").pop()!;
  try {
    const data = await readFile(path.join(/*turbopackIgnore: true*/ UPLOAD_ROOT, ...parts));
    return new Response(data, {
      headers: {
        "content-type": MIME_BY_EXT[ext],
        // file names are random UUIDs and never change, so cache forever
        "cache-control": "public, max-age=31536000, immutable",
        "x-content-type-options": "nosniff",
        // SVGs can contain scripts: block them from running
        "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
