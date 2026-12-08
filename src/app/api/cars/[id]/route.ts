import { z } from "zod";
import { getCarById } from "@/db/queries";

// GET /api/cars/:id
export async function GET(_request: Request, ctx: RouteContext<"/api/cars/[id]">) {
  const { id } = await ctx.params;
  if (!z.uuid().safeParse(id).success) {
    return Response.json({ error: "Invalid car id" }, { status: 400 });
  }

  const car = await getCarById(id);
  if (!car) return Response.json({ error: "Car not found" }, { status: 404 });
  return Response.json({ data: car });
}
