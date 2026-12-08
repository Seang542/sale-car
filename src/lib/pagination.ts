import { z } from "zod";

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

/** ?page=1&pageSize=20 — invalid or missing values fall back to defaults instead of erroring. */
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).catch(DEFAULT_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
});

export type PageParams = z.infer<typeof paginationSchema>;

export type PageMeta = PageParams & { total: number; totalPages: number };

export type Paginated<T> = { data: T[]; pagination: PageMeta };

export function parsePagination(params: Record<string, string | string[] | undefined>): PageParams {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return paginationSchema.parse({ page: first(params.page), pageSize: first(params.pageSize) });
}

export const offsetOf = ({ page, pageSize }: PageParams) => (page - 1) * pageSize;

export function pageMeta(params: PageParams, total: number): PageMeta {
  return { ...params, total, totalPages: Math.max(1, Math.ceil(total / params.pageSize)) };
}
