import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cars, db, inquiries, inquiryStatusEnum } from "@/db";
import { requireAdmin } from "@/lib/auth";
import { setInquiryStatus } from "../actions";

const typeLabel = { test_drive: "Test drive", valuation: "Valuation", general: "Question" } as const;

export default async function AdminInquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  await requireAdmin();
  const { status } = await searchParams;
  const filter = inquiryStatusEnum.enumValues.find((s) => s === status);

  const rows = await db
    .select({ inquiry: inquiries, car: { id: cars.id, make: cars.make, model: cars.model, year: cars.year } })
    .from(inquiries)
    .leftJoin(cars, eq(inquiries.carId, cars.id))
    .where(filter ? eq(inquiries.status, filter) : undefined)
    .orderBy(desc(inquiries.createdAt))
    .limit(200);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black">Inquiries</h1>

      <div className="flex flex-wrap gap-2">
        {[undefined, ...inquiryStatusEnum.enumValues].map((s) => (
          <Button
            key={s ?? "all"}
            size="sm"
            variant={filter === s ? "default" : "outline"}
            nativeButton={false}
            render={<Link href={s ? `/admin/inquiries?status=${s}` : "/admin/inquiries"} />}
          >
            {s ?? "all"}
          </Button>
        ))}
      </div>

      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer</TableHead>
              <TableHead>Request</TableHead>
              <TableHead className="hidden md:table-cell">Received</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(({ inquiry, car }) => (
              <TableRow key={inquiry.id}>
                <TableCell>
                  <p className="font-medium">{inquiry.name}</p>
                  <a href={`tel:${inquiry.phone}`} className="font-mono text-xs text-primary hover:underline">
                    {inquiry.phone}
                  </a>
                  {inquiry.email && <p className="text-xs text-muted-foreground">{inquiry.email}</p>}
                  {inquiry.userId && <Badge variant="outline" className="mt-1">Member</Badge>}
                </TableCell>
                <TableCell className="max-w-xs whitespace-normal">
                  <p className="font-medium">{typeLabel[inquiry.type]}</p>
                  {car && (
                    <Link href={`/cars/${car.id}`} className="text-sm text-primary hover:underline">
                      {car.year} {car.make} {car.model}
                    </Link>
                  )}
                  {inquiry.message && <p className="text-sm text-muted-foreground">{inquiry.message}</p>}
                </TableCell>
                <TableCell className="hidden font-mono text-xs md:table-cell">
                  {inquiry.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {inquiryStatusEnum.enumValues.map((s) => (
                      <form key={s} action={setInquiryStatus}>
                        <input type="hidden" name="id" value={inquiry.id} />
                        <input type="hidden" name="status" value={s} />
                        <Button type="submit" size="xs" variant={inquiry.status === s ? "default" : "ghost"} disabled={inquiry.status === s}>
                          {s}
                        </Button>
                      </form>
                    ))}
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                  No inquiries.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
