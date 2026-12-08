import { getBrands } from "@/db/queries";
import { requireAdmin } from "@/lib/auth";
import { CarForm } from "../car-form";

export default async function NewCarPage() {
  await requireAdmin();
  const brands = (await getBrands()).map((b) => b.name);
  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-3xl font-black">Add car</h1>
      <CarForm brands={brands} />
    </div>
  );
}
