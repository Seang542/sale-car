import { CAR_SORTS, listCars } from "@/db/admin-queries";
import { carStatusEnum } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { parseListParams } from "@/lib/list-params";
import { CarsTable } from "./cars-table";

export default async function AdminCarsPage({ searchParams }: PageProps<"/admin/cars">) {
  await requireAdmin();
  const raw = await searchParams;
  const params = parseListParams(raw, CAR_SORTS, { sort: "createdAt", dir: "desc" });
  const status = carStatusEnum.enumValues.find((s) => s === raw.status);
  const { data, meta } = await listCars(params, status);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <h1 className="text-3xl font-black">Cars</h1>
      <CarsTable data={data} meta={meta} sort={params.sort} dir={params.dir} />
    </div>
  );
}
