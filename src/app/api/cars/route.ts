import { z } from "zod";
import { getCars } from "@/db/queries";
import { bodyTypeEnum, conditionEnum } from "@/db/schema";

const querySchema = z.object({
  make: z.string().trim().min(1).max(50).optional(),
  body: z.enum(bodyTypeEnum.enumValues).optional(),
  condition: z.enum(conditionEnum.enumValues).optional(),
  maxPrice: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

// GET /api/cars?make=Toyota&body=SUV&condition=Used&maxPrice=30000&limit=12
export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = querySchema.safeParse(params);
  if (!parsed.success) {
    return Response.json({ error: "Invalid query", issues: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  }

  const data = await getCars(parsed.data);
  return Response.json({ data, count: data.length });
}
