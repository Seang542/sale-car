import { z } from "zod";
import { auth } from "@/lib/auth";
import { saveUpload, UPLOAD_KINDS, UploadError } from "@/lib/uploads";

// POST /api/uploads (multipart: file, kind=cars|brands) — admin only. Returns { path }.
export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session || session.user.role !== "admin") {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const kind = z.enum(UPLOAD_KINDS).safeParse(form?.get("kind"));
  if (!(file instanceof File) || !kind.success) {
    return Response.json({ error: "Send a file and kind (cars or brands)." }, { status: 400 });
  }

  try {
    const path = await saveUpload(file, kind.data);
    return Response.json({ path }, { status: 201 });
  } catch (err) {
    if (err instanceof UploadError) return Response.json({ error: err.message }, { status: 400 });
    throw err;
  }
}
