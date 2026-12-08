import { boolean, index, integer, pgEnum, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export * from "./auth-schema";

export const fuelEnum = pgEnum("fuel", ["Petrol", "Diesel", "Hybrid", "Electric"]);
export const transmissionEnum = pgEnum("transmission", ["Auto", "Manual"]);
export const bodyTypeEnum = pgEnum("body_type", ["Sedan", "SUV", "Pickup", "Hatchback", "EV"]);
export const conditionEnum = pgEnum("condition", ["New", "Used"]);
/**
 * draft     – hidden, only admins see it
 * available – listed, customers can book a test drive
 * reserved  – listed with a "Reserved" badge (deposit paid), booking closed
 * sold      – hidden from listings; its page stays reachable and shows "Sold"
 */
export const carStatusEnum = pgEnum("car_status", ["draft", "available", "reserved", "sold"]);
export const inquiryTypeEnum = pgEnum("inquiry_type", ["test_drive", "valuation", "general"]);
export const inquiryStatusEnum = pgEnum("inquiry_status", ["new", "contacted", "closed"]);

export const cars = pgTable(
  "cars",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    make: text("make").notNull(),
    model: text("model").notNull(),
    year: integer("year").notNull(),
    /** Price in whole USD */
    price: integer("price").notNull(),
    mileageKm: integer("mileage_km").notNull().default(0),
    fuel: fuelEnum("fuel").notNull(),
    transmission: transmissionEnum("transmission").notNull(),
    body: bodyTypeEnum("body").notNull(),
    condition: conditionEnum("condition").notNull(),
    location: text("location").notNull(),
    description: text("description"),
    imageUrl: text("image_url"),
    /** Hue (oklch) for the placeholder visual until real photos exist */
    hue: integer("hue").notNull().default(30),
    featured: boolean("featured").notNull().default(false),
    status: carStatusEnum("status").notNull().default("available"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    index("cars_make_idx").on(t.make),
    index("cars_body_idx").on(t.body),
    index("cars_price_idx").on(t.price),
    index("cars_status_idx").on(t.status),
  ],
);

/** Car brands. Logo files live on disk in /uploads/brands; only the path is stored here. */
export const brands = pgTable("brands", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  logoPath: text("logo_path"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const inquiries = pgTable("inquiries", {
  id: uuid("id").primaryKey().defaultRandom(),
  carId: uuid("car_id").references(() => cars.id, { onDelete: "set null" }),
  /** Set when a signed-in member makes the inquiry */
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  type: inquiryTypeEnum("type").notNull().default("general"),
  status: inquiryStatusEnum("status").notNull().default("new"),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  message: text("message"),
  /** Test-drive date & time the customer asked for, as local showroom time (Asia/Vientiane), "YYYY-MM-DD HH:mm:ss" */
  preferredAt: timestamp("preferred_at", { mode: "string" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Cars a member has saved (heart button) */
export const favorites = pgTable(
  "favorites",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    carId: uuid("car_id")
      .notNull()
      .references(() => cars.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.carId] })],
);

export type Car = typeof cars.$inferSelect;
export type NewCar = typeof cars.$inferInsert;
export type Inquiry = typeof inquiries.$inferSelect;
export type Brand = typeof brands.$inferSelect;
export type BodyType = (typeof bodyTypeEnum.enumValues)[number];
export type CarStatus = (typeof carStatusEnum.enumValues)[number];
