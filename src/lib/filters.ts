import { z } from "zod";

export const BODY_TYPES = ["SUV", "Pickup", "Sedan", "Hatchback", "EV"] as const;
export const CONDITIONS = ["New", "Used"] as const;
export const BUDGETS = [20000, 30000, 45000] as const;

/** Parses /cars?make=&body=&condition=&maxPrice= ; invalid values are dropped instead of erroring. */
export const searchSchema = z.object({
  make: z.string().trim().min(1).max(50).optional().catch(undefined),
  body: z.enum(BODY_TYPES).optional().catch(undefined),
  condition: z.enum(CONDITIONS).optional().catch(undefined),
  maxPrice: z.coerce.number().int().positive().optional().catch(undefined),
});

export type SearchFilters = z.infer<typeof searchSchema>;

export function toQueryString(f: SearchFilters) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  const s = qs.toString();
  return s ? `?${s}` : "";
}
