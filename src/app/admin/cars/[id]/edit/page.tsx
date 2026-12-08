import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { cars, db } from "@/db";
import { getBrands } from "@/db/queries";
import { requireAdmin } from "@/lib/auth";
import { CarForm } from "../../car-form";

export default async function EditCarPage({ params }: PageProps<"/admin/cars/[id]/edit">) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [car] = await db.select().from(cars).where(eq(cars.id, id)).limit(1);
  if (!car) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-3xl font-black">
        Edit {car.year} {car.make} {car.model}
      </h1>
      <CarForm car={car} brands={(await getBrands()).map((b) => b.name)} />
    </div>
  );
}
