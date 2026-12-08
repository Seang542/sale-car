import "server-only";
import { and, asc, count, desc, eq, getTableColumns, ilike, inArray, lte, type SQL } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { brands, db, cars, type BodyType } from "@/db";
import { offsetOf, pageMeta, type PageParams, type Paginated } from "@/lib/pagination";

export const CARS_TAG = "cars";
export const BRANDS_TAG = "brands";

/** Car columns plus the brand logo path (matched by make = brand name). */
const carWithBrand = { ...getTableColumns(cars), brandLogo: brands.logoPath };
export type CarWithBrand = typeof cars.$inferSelect & { brandLogo: string | null };

export async function getBrands() {
  "use cache";
  cacheLife("minutes");
  cacheTag(BRANDS_TAG);
  return db.select().from(brands).orderBy(asc(brands.name));
}

/** Statuses customers can see in listings. */
const LISTED = inArray(cars.status, ["available", "reserved"]);

export type CarFilters = {
  make?: string;
  body?: BodyType;
  condition?: "New" | "Used";
  maxPrice?: number;
};

export async function getCars(
  filters: CarFilters = {},
  paging: PageParams = { page: 1, pageSize: 20 },
): Promise<Paginated<CarWithBrand>> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CARS_TAG, BRANDS_TAG);

  const where: SQL[] = [LISTED];
  if (filters.make) where.push(ilike(cars.make, filters.make));
  if (filters.body) where.push(eq(cars.body, filters.body));
  if (filters.condition) where.push(eq(cars.condition, filters.condition));
  if (filters.maxPrice) where.push(lte(cars.price, filters.maxPrice));

  const [data, [{ total }]] = await Promise.all([
    db
      .select(carWithBrand)
      .from(cars)
      .leftJoin(brands, eq(brands.name, cars.make))
      .where(and(...where))
      .orderBy(desc(cars.createdAt), asc(cars.make), asc(cars.model))
      .limit(paging.pageSize)
      .offset(offsetOf(paging)),
    db.select({ total: count() }).from(cars).where(and(...where)),
  ]);
  return { data, pagination: pageMeta(paging, total) };
}

export async function getFeaturedCars(limit = 6) {
  "use cache";
  cacheLife("minutes");
  cacheTag(CARS_TAG, BRANDS_TAG);

  return db
    .select(carWithBrand)
    .from(cars)
    .leftJoin(brands, eq(brands.name, cars.make))
    .where(and(eq(cars.featured, true), LISTED))
    .orderBy(desc(cars.createdAt), asc(cars.make), asc(cars.model))
    .limit(limit);
}

export async function getCarById(id: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(CARS_TAG, BRANDS_TAG, `car:${id}`);

  const [car] = await db
    .select(carWithBrand)
    .from(cars)
    .leftJoin(brands, eq(brands.name, cars.make))
    .where(eq(cars.id, id))
    .limit(1);
  return car ?? null;
}

export async function getInventoryStats() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CARS_TAG);

  const byBody = await db
    .select({ type: cars.body, count: count() })
    .from(cars)
    .where(LISTED)
    .groupBy(cars.body)
    .orderBy(desc(count()));

  const total = byBody.reduce((sum, b) => sum + b.count, 0);
  return { total, byBody };
}
