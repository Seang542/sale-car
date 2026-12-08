import { parsePagination, type PageParams } from "@/lib/pagination";

export type SortDirection = "asc" | "desc";

export type ListParams<S extends string> = PageParams & {
  q: string;
  sort: S;
  dir: SortDirection;
};

type RawParams = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * Reads ?q=&sort=&dir=&page=&pageSize= for an admin list.
 * `sortable` is a whitelist: unknown sort keys fall back to the default, so the URL can't sort by arbitrary columns.
 */
export function parseListParams<S extends string>(
  raw: RawParams,
  sortable: readonly S[],
  defaults: { sort: S; dir: SortDirection },
): ListParams<S> {
  const sort = sortable.find((s) => s === first(raw.sort)) ?? defaults.sort;
  const dirRaw = first(raw.dir);
  const dir: SortDirection = dirRaw === "asc" || dirRaw === "desc" ? dirRaw : defaults.dir;
  const q = (first(raw.q) ?? "").trim().slice(0, 100);
  return { ...parsePagination(raw), q, sort, dir };
}

/** Escape % and _ so a search for "50%" doesn't act as a wildcard. */
export const likePattern = (q: string) => `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
