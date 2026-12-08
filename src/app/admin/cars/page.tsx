import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { PencilIcon, PlusIcon, StarIcon, Trash2Icon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { carStatusEnum, cars, db } from "@/db";
import { StatusBadge } from "@/components/site/status-badge";
import { requireAdmin } from "@/lib/auth";
import { formatKm, formatPrice } from "@/lib/cars";
import { deleteCar, toggleFeatured } from "../actions";
import { StatusSelect } from "./status-select";
import { ConfirmSubmit } from "./confirm-submit";

export default async function AdminCarsPage({ searchParams }: PageProps<"/admin/cars">) {
  await requireAdmin();
  const { status } = await searchParams;
  const filter = carStatusEnum.enumValues.find((s) => s === status);
  const rows = await db
    .select()
    .from(cars)
    .where(filter ? eq(cars.status, filter) : undefined)
    .orderBy(desc(cars.createdAt), asc(cars.make), asc(cars.model));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-black">Cars</h1>
        <Button nativeButton={false} render={<Link href="/admin/cars/new" />}>
          <PlusIcon data-icon="inline-start" /> Add car
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[undefined, ...carStatusEnum.enumValues].map((s) => (
          <Button
            key={s ?? "all"}
            size="sm"
            variant={filter === s ? "default" : "outline"}
            nativeButton={false}
            render={<Link href={s ? `/admin/cars?status=${s}` : "/admin/cars"} />}
          >
            {s ?? "all"}
          </Button>
        ))}
      </div>

      <div className="rounded-xl border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Car</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className="hidden lg:table-cell">Mileage</TableHead>
              <TableHead className="hidden md:table-cell">Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((car) => (
              <TableRow key={car.id}>
                <TableCell>
                  <Link href={`/cars/${car.id}`} className="font-medium hover:underline">
                    {car.year} {car.make} {car.model}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {car.condition} · {car.body} · {car.fuel}
                  </p>
                </TableCell>
                <TableCell className="font-mono">{formatPrice(car.price)}</TableCell>
                <TableCell className="hidden font-mono lg:table-cell">{formatKm(car.mileageKm)}</TableCell>
                <TableCell className="hidden md:table-cell">{car.location}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    <StatusBadge status={car.status} always />
                    {car.featured && <Badge>Featured</Badge>}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <StatusSelect key={car.status} carId={car.id} status={car.status} />
                    <form action={toggleFeatured}>
                      <input type="hidden" name="id" value={car.id} />
                      <input type="hidden" name="value" value={String(!car.featured)} />
                      <Button type="submit" variant="ghost" size="icon-sm" aria-label={car.featured ? "Unfeature" : "Feature on homepage"} title={car.featured ? "Unfeature" : "Feature on homepage"}>
                        <StarIcon className={car.featured ? "fill-primary text-primary" : undefined} />
                      </Button>
                    </form>
                    <Button variant="ghost" size="icon-sm" aria-label="Edit" nativeButton={false} render={<Link href={`/admin/cars/${car.id}/edit`} />}>
                      <PencilIcon />
                    </Button>
                    <form action={deleteCar}>
                      <input type="hidden" name="id" value={car.id} />
                      <ConfirmSubmit label={`Delete ${car.year} ${car.make} ${car.model}?`}>
                        <Trash2Icon />
                      </ConfirmSubmit>
                    </form>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No cars yet. Add your first car.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
