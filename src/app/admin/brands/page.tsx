import { count, eq } from "drizzle-orm";
import { brands, cars, db } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { BrandRow, NewBrandForm } from "./brand-forms";

export default async function AdminBrandsPage() {
  await requireAdmin();
  const rows = await db
    .select({ brand: brands, carCount: count(cars.id) })
    .from(brands)
    .leftJoin(cars, eq(cars.make, brands.name))
    .groupBy(brands.id)
    .orderBy(brands.name);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black">Brands</h1>
        <p className="text-sm text-muted-foreground">Logos are saved as files in the project&apos;s uploads/brands folder.</p>
      </div>

      <NewBrandForm />

      <div className="grid gap-3">
        {rows.map(({ brand, carCount }) => (
          <BrandRow key={brand.id} brand={brand} carCount={carCount} />
        ))}
      </div>
    </div>
  );
}
