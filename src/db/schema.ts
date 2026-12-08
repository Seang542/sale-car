import { boolean, index, integer, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const fuelEnum = pgEnum("fuel", ["Petrol", "Diesel", "Hybrid", "Electric"]);
export const transmissionEnum = pgEnum("transmission", ["Auto", "Manual"]);
export const bodyTypeEnum = pgEnum("body_type", ["Sedan", "SUV", "Pickup", "Hatchback", "EV"]);
export const conditionEnum = pgEnum("condition", ["New", "Used"]);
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
    sold: boolean("sold").notNull().default(false),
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
  ],
);

export const inquiries = pgTable("inquiries", {
  id: uuid("id").primaryKey().defaultRandom(),
  carId: uuid("car_id").references(() => cars.id, { onDelete: "set null" }),
  type: inquiryTypeEnum("type").notNull().default("general"),
  status: inquiryStatusEnum("status").notNull().default("new"),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  message: text("message"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Car = typeof cars.$inferSelect;
export type NewCar = typeof cars.$inferInsert;
export type Inquiry = typeof inquiries.$inferSelect;
export type BodyType = (typeof bodyTypeEnum.enumValues)[number];
