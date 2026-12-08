import { z } from "zod";
import { getCars } from "@/db/queries";
import { bodyTypeEnum, conditionEnum } from "@/db/schema";
import { MAX_PAGE_SIZE } from "@/lib/pagination";

const querySchema = z.object({
  make: z.string().trim().min(1).max(50).optional(),
  body: z.enum(bodyTypeEnum.enumValues).optional(),
  condition: z.enum(conditionEnum.enumValues).optional(),
  maxPrice: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(20),
});

// GET /api/cars?make=Toyota&body=SUV&condition=Used&maxPrice=30000&page=1&pageSize=20
// → { data: Car[], pagination: { page, pageSize, total, totalPages } }
export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = querySchema.safeParse(params);
  if (!parsed.success) {
    return Response.json({ error: "Invalid query", issues: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  }

  const { page, pageSize, ...filters } = parsed.data;
  const result = await getCars(filters, { page, pageSize });
  return Response.json(result);
}
