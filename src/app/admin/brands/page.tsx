import { BRAND_SORTS, listBrands } from "@/db/admin-queries";
import { requireAdmin } from "@/lib/auth";
import { parseListParams } from "@/lib/list-params";
import { BrandsTable } from "./brands-table";

export default async function AdminBrandsPage({ searchParams }: PageProps<"/admin/brands">) {
  await requireAdmin();
  const params = parseListParams(await searchParams, BRAND_SORTS, { sort: "name", dir: "asc" });
  const { data, meta } = await listBrands(params);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <h1 className="text-3xl font-black">Brands</h1>
      <BrandsTable data={data} meta={meta} sort={params.sort} dir={params.dir} />
    </div>
  );
}
