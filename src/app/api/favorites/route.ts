import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, favorites } from "@/db";
import { auth } from "@/lib/auth";

const bodySchema = z.object({ carId: z.uuid() });

async function currentUserId(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user.id ?? null;
}

// GET /api/favorites — ids of the signed-in member's saved cars
export async function GET(request: Request) {
  const userId = await currentUserId(request);
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.select({ carId: favorites.carId }).from(favorites).where(eq(favorites.userId, userId));
  return Response.json({ data: rows.map((r) => r.carId) });
}

// POST /api/favorites { carId }
export async function POST(request: Request) {
  const userId = await currentUserId(request);
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid car id" }, { status: 400 });

  try {
    await db.insert(favorites).values({ userId, carId: parsed.data.carId }).onConflictDoNothing();
  } catch (err) {
    if ((err as { cause?: { code?: string } }).cause?.code === "23503") {
      return Response.json({ error: "Car not found" }, { status: 404 });
    }
    throw err;
  }
  return Response.json({ ok: true }, { status: 201 });
}

// DELETE /api/favorites { carId }
export async function DELETE(request: Request) {
  const userId = await currentUserId(request);
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid car id" }, { status: 400 });

  await db.delete(favorites).where(and(eq(favorites.userId, userId), eq(favorites.carId, parsed.data.carId)));
  return Response.json({ ok: true });
}
