// Seed sample inventory: `bun run db:seed` (Bun loads .env.local automatically)
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { brands, cars, type NewCar } from "./schema";

const url = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

const client = postgres(url, { max: 1 });
const db = drizzle(client);

const sample: NewCar[] = [
  { make: "Toyota", model: "Hilux Revo", year: 2024, price: 38900, mileageKm: 0, fuel: "Diesel", transmission: "Auto", body: "Pickup", condition: "New", location: "Vientiane", hue: 30, featured: true },
  { make: "Honda", model: "CR-V e:HEV", year: 2023, price: 41500, mileageKm: 12400, fuel: "Hybrid", transmission: "Auto", body: "SUV", condition: "Used", location: "Vientiane", hue: 250, featured: true },
  { make: "Mazda", model: "Mazda3", year: 2022, price: 22800, mileageKm: 31000, fuel: "Petrol", transmission: "Auto", body: "Hatchback", condition: "Used", location: "Luang Prabang", hue: 20, featured: true },
  { make: "BYD", model: "Atto 3", year: 2024, price: 34900, mileageKm: 0, fuel: "Electric", transmission: "Auto", body: "EV", condition: "New", location: "Vientiane", hue: 160, featured: true },
  { make: "Ford", model: "Ranger Wildtrak", year: 2023, price: 44200, mileageKm: 8700, fuel: "Diesel", transmission: "Auto", body: "Pickup", condition: "Used", location: "Pakse", hue: 70, featured: true },
  { make: "Toyota", model: "Camry", year: 2021, price: 27500, mileageKm: 45200, fuel: "Petrol", transmission: "Auto", body: "Sedan", condition: "Used", location: "Savannakhet", hue: 280, featured: true },
  { make: "Toyota", model: "Fortuner", year: 2022, price: 39800, mileageKm: 26000, fuel: "Diesel", transmission: "Auto", body: "SUV", condition: "Used", location: "Vientiane", hue: 220 },
  { make: "Mitsubishi", model: "Xpander", year: 2023, price: 21900, mileageKm: 9800, fuel: "Petrol", transmission: "Auto", body: "SUV", condition: "Used", location: "Pakse", hue: 200 },
  { make: "Isuzu", model: "D-Max", year: 2024, price: 31200, mileageKm: 0, fuel: "Diesel", transmission: "Manual", body: "Pickup", condition: "New", location: "Savannakhet", hue: 10 },
  { make: "Honda", model: "City", year: 2022, price: 17600, mileageKm: 28400, fuel: "Petrol", transmission: "Auto", body: "Sedan", condition: "Used", location: "Vientiane", hue: 300 },
  { make: "Kia", model: "Picanto", year: 2021, price: 11900, mileageKm: 39000, fuel: "Petrol", transmission: "Manual", body: "Hatchback", condition: "Used", location: "Luang Prabang", hue: 120 },
  { make: "Tesla", model: "Model Y", year: 2024, price: 52900, mileageKm: 0, fuel: "Electric", transmission: "Auto", body: "EV", condition: "New", location: "Vientiane", hue: 260 },
];

const existing = await db.$count(cars);
if (existing > 0) {
  console.log(`cars table already has ${existing} rows — skipping seed.`);
} else {
  await db.insert(cars).values(sample);
  console.log(`Inserted ${sample.length} cars.`);
}
// Brands come from the makes in inventory; upload logos later in /admin/brands
const makes = await db.selectDistinct({ name: cars.make }).from(cars);
const added = await db.insert(brands).values(makes).onConflictDoNothing().returning();
console.log(`Added ${added.length} brands.`);

await client.end();
