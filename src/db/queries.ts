import "server-only";
import { and, count, desc, eq, ilike, lte, type SQL } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, cars, type BodyType } from "@/db";

export const CARS_TAG = "cars";

export type CarFilters = {
  make?: string;
  body?: BodyType;
  condition?: "New" | "Used";
  maxPrice?: number;
  limit?: number;
};

export async function getCars(filters: CarFilters = {}) {
  "use cache";
  cacheLife("minutes");
  cacheTag(CARS_TAG);

  const where: SQL[] = [eq(cars.sold, false)];
  if (filters.make) where.push(ilike(cars.make, filters.make));
  if (filters.body) where.push(eq(cars.body, filters.body));
  if (filters.condition) where.push(eq(cars.condition, filters.condition));
  if (filters.maxPrice) where.push(lte(cars.price, filters.maxPrice));

  return db
    .select()
    .from(cars)
    .where(and(...where))
    .orderBy(desc(cars.createdAt))
    .limit(Math.min(filters.limit ?? 24, 100));
}

export async function getFeaturedCars(limit = 6) {
  "use cache";
  cacheLife("minutes");
  cacheTag(CARS_TAG);

  return db
    .select()
    .from(cars)
    .where(and(eq(cars.featured, true), eq(cars.sold, false)))
    .orderBy(desc(cars.createdAt))
    .limit(limit);
}

export async function getCarById(id: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(CARS_TAG, `car:${id}`);

  const [car] = await db.select().from(cars).where(eq(cars.id, id)).limit(1);
  return car ?? null;
}

export async function getInventoryStats() {
  "use cache";
  cacheLife("minutes");
  cacheTag(CARS_TAG);

  const byBody = await db
    .select({ type: cars.body, count: count() })
    .from(cars)
    .where(eq(cars.sold, false))
    .groupBy(cars.body)
    .orderBy(desc(count()));

  const total = byBody.reduce((sum, b) => sum + b.count, 0);
  return { total, byBody };
}
