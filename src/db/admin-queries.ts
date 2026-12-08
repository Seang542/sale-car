import "server-only";
import { and, asc, count, desc, eq, ilike, or, sql, type AnyColumn, type SQL } from "drizzle-orm";
import { brands, cars, db, inquiries, user, type CarStatus } from "@/db";
import { likePattern, type ListParams } from "@/lib/list-params";
import { offsetOf, pageMeta } from "@/lib/pagination";

/** Admin lists are never cached: admins must always see the latest rows. */

const order = (col: AnyColumn | SQL, dir: "asc" | "desc") => (dir === "asc" ? asc(col) : desc(col));

// ---------- Cars ----------

export const CAR_SORTS = ["createdAt", "make", "year", "price", "mileageKm", "location", "status"] as const;
export type CarSort = (typeof CAR_SORTS)[number];

export async function listCars(p: ListParams<CarSort>, status?: CarStatus) {
  const where = and(
    status ? eq(cars.status, status) : undefined,
    p.q ? or(ilike(cars.make, likePattern(p.q)), ilike(cars.model, likePattern(p.q)), ilike(cars.location, likePattern(p.q))) : undefined,
  );
  const sortCol = { createdAt: cars.createdAt, make: cars.make, year: cars.year, price: cars.price, mileageKm: cars.mileageKm, location: cars.location, status: cars.status }[p.sort];

  const [data, [{ total }]] = await Promise.all([
    db
      .select()
      .from(cars)
      .where(where)
      .orderBy(order(sortCol, p.dir), asc(cars.make), asc(cars.model), asc(cars.id))
      .limit(p.pageSize)
      .offset(offsetOf(p)),
    db.select({ total: count() }).from(cars).where(where),
  ]);
  return { data, meta: pageMeta(p, total) };
}

// ---------- Inquiries ----------

export const INQUIRY_SORTS = ["createdAt", "name", "type", "status", "preferredAt"] as const;
export type InquirySort = (typeof INQUIRY_SORTS)[number];

export async function listInquiries(p: ListParams<InquirySort>, status?: "new" | "contacted" | "closed") {
  const where = and(
    status ? eq(inquiries.status, status) : undefined,
    p.q
      ? or(
          ilike(inquiries.name, likePattern(p.q)),
          ilike(inquiries.phone, likePattern(p.q)),
          ilike(inquiries.email, likePattern(p.q)),
          ilike(inquiries.message, likePattern(p.q)),
          ilike(cars.model, likePattern(p.q)),
        )
      : undefined,
  );
  const sortCol = {
    createdAt: inquiries.createdAt,
    name: inquiries.name,
    type: inquiries.type,
    status: inquiries.status,
    preferredAt: inquiries.preferredAt,
  }[p.sort];

  const [data, [{ total }]] = await Promise.all([
    db
      .select({ inquiry: inquiries, car: { id: cars.id, make: cars.make, model: cars.model, year: cars.year } })
      .from(inquiries)
      .leftJoin(cars, eq(inquiries.carId, cars.id))
      .where(where)
      .orderBy(order(sortCol, p.dir), desc(inquiries.id))
      .limit(p.pageSize)
      .offset(offsetOf(p)),
    db.select({ total: count() }).from(inquiries).leftJoin(cars, eq(inquiries.carId, cars.id)).where(where),
  ]);
  return { data, meta: pageMeta(p, total) };
}

// ---------- Users ----------

export const USER_SORTS = ["createdAt", "name", "email", "role"] as const;
export type UserSort = (typeof USER_SORTS)[number];

export async function listUsers(p: ListParams<UserSort>, role?: "admin" | "user") {
  const where = and(
    role ? eq(user.role, role) : undefined,
    p.q ? or(ilike(user.name, likePattern(p.q)), ilike(user.email, likePattern(p.q)), ilike(user.username, likePattern(p.q))) : undefined,
  );
  const sortCol = { createdAt: user.createdAt, name: user.name, email: user.email, role: user.role }[p.sort];

  const [data, [{ total }]] = await Promise.all([
    db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        displayUsername: user.displayUsername,
        role: user.role,
        createdAt: user.createdAt,
      })
      .from(user)
      .where(where)
      .orderBy(order(sortCol, p.dir), asc(user.id))
      .limit(p.pageSize)
      .offset(offsetOf(p)),
    db.select({ total: count() }).from(user).where(where),
  ]);
  return { data, meta: pageMeta(p, total) };
}

// ---------- Brands ----------

export const BRAND_SORTS = ["name", "carCount", "createdAt"] as const;
export type BrandSort = (typeof BRAND_SORTS)[number];

export async function listBrands(p: ListParams<BrandSort>) {
  const where = p.q ? ilike(brands.name, likePattern(p.q)) : undefined;
  const carCount = sql<number>`count(${cars.id})::int`;
  const sortCol = { name: brands.name, carCount, createdAt: brands.createdAt }[p.sort];

  const [data, [{ total }]] = await Promise.all([
    db
      .select({ brand: brands, carCount })
      .from(brands)
      .leftJoin(cars, eq(cars.make, brands.name))
      .where(where)
      .groupBy(brands.id)
      .orderBy(order(sortCol, p.dir), asc(brands.name))
      .limit(p.pageSize)
      .offset(offsetOf(p)),
    db.select({ total: count() }).from(brands).where(where),
  ]);
  return { data, meta: pageMeta(p, total) };
}
