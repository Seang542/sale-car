import { INQUIRY_SORTS, listInquiries } from "@/db/admin-queries";
import { inquiryStatusEnum } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { parseListParams } from "@/lib/list-params";
import { InquiriesTable } from "./inquiries-table";

export default async function AdminInquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  await requireAdmin();
  const raw = await searchParams;
  const params = parseListParams(raw, INQUIRY_SORTS, { sort: "createdAt", dir: "desc" });
  const status = inquiryStatusEnum.enumValues.find((s) => s === raw.status);
  const { data, meta } = await listInquiries(params, status);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <h1 className="text-3xl font-black">Inquiries</h1>
      <InquiriesTable data={data} meta={meta} sort={params.sort} dir={params.dir} />
    </div>
  );
}
