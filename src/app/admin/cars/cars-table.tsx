"use client";

/* eslint-disable @next/next/no-img-element -- uploaded photos are served by our own /uploads route */
import { useMemo, useTransition } from "react";
import Link from "next/link";
import { CarFrontIcon, PencilIcon, PlusIcon, StarIcon } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { DataTable, MobileListCard, UrlSelectFilter, type Column } from "@/components/widgets/data-table";
import { IconAction } from "@/components/widgets/icon-action";
import type { Car } from "@/db/schema";
import type { PageMeta } from "@/lib/pagination";
import type { SortDirection } from "@/lib/list-params";
import { formatKm, formatPrice } from "@/lib/cars";
import { deleteCar, toggleFeatured } from "../actions";
import { ConfirmDelete } from "./confirm-delete";
import { STATUS_ITEMS, StatusSelect } from "./status-select";

function Thumb({ car }: { car: Car }) {
  return car.imageUrl ? (
    <img src={car.imageUrl} alt="" className="h-9 w-14 shrink-0 rounded object-cover" />
  ) : (
    <span
      className="grid h-9 w-14 shrink-0 place-items-center rounded"
      style={{ background: `linear-gradient(160deg, oklch(0.94 0.02 ${car.hue}), oklch(0.82 0.05 ${car.hue}))` }}
    >
      <CarFrontIcon className="size-4 text-foreground/30" />
    </span>
  );
}

function FeaturedToggle({ car }: { car: Car }) {
  const [pending, startTransition] = useTransition();
  return (
    <IconAction
      label={car.featured ? "Remove from homepage" : "Feature on homepage"}
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const fd = new FormData();
          fd.set("id", car.id);
          fd.set("value", String(!car.featured));
          await toggleFeatured(fd);
        })
      }
    >
      <StarIcon className={car.featured ? "size-4 fill-primary text-primary" : "size-4"} />
    </IconAction>
  );
}

function Actions({ car }: { car: Car }) {
  return (
    <div className="flex items-center justify-end gap-0.5">
      <FeaturedToggle car={car} />
      <IconAction label="Edit" href={`/admin/cars/${car.id}/edit`}>
        <PencilIcon className="size-4" />
      </IconAction>
      <ConfirmDelete
        id={car.id}
        action={deleteCar}
        title={`Delete ${car.year} ${car.make} ${car.model}?`}
        description="The car, its photo and any saved hearts will be removed. Inquiries stay, without the car link."
        successMessage="Car deleted"
      />
    </div>
  );
}

export function CarsTable({ data, meta, sort, dir }: { data: Car[]; meta: PageMeta; sort: string; dir: SortDirection }) {
  const columns = useMemo<Column<Car>[]>(
    () => [
      {
        key: "make",
        header: "Car",
        sortable: true,
        render: (car) => (
          <div className="flex items-center gap-3">
            <Thumb car={car} />
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">
                {car.year} {car.make} {car.model}
              </p>
              <p className="truncate text-muted-foreground">
                {car.condition} · {car.body} · {car.fuel} · {car.transmission}
              </p>
            </div>
          </div>
        ),
      },
      { key: "year", header: "Year", sortable: true, className: "w-16", hideOnMobile: true, render: (car) => <span className="font-mono">{car.year}</span> },
      { key: "price", header: "Price", sortable: true, className: "w-28", render: (car) => <span className="font-mono font-medium">{formatPrice(car.price)}</span> },
      {
        key: "mileageKm",
        header: "Mileage",
        sortable: true,
        className: "w-28",
        hideOnMobile: true,
        render: (car) => <span className="font-mono text-muted-foreground">{formatKm(car.mileageKm)}</span>,
      },
      { key: "location", header: "Location", sortable: true, className: "w-32", render: (car) => car.location },
      { key: "status", header: "Status", sortable: true, className: "w-32", render: (car) => <StatusSelect key={car.status} carId={car.id} status={car.status} /> },
      {
        key: "createdAt",
        header: "Added",
        sortable: true,
        className: "w-24",
        hideOnMobile: true,
        render: (car) => <span className="text-muted-foreground">{format(car.createdAt, "dd/MM/yyyy")}</span>,
      },
      { key: "actions", header: "", className: "w-28 text-right", render: (car) => <Actions car={car} /> },
    ],
    [],
  );

  return (
    <DataTable
      data={data}
      columns={columns}
      meta={meta}
      sort={sort}
      dir={dir}
      getRowKey={(car) => car.id}
      getRowHref={(car) => `/admin/cars/${car.id}/edit`}
      searchPlaceholder="Search make, model or location…"
      emptyText="No cars found"
      filters={
        <>
          <UrlSelectFilter param="status" label="Statuses" options={STATUS_ITEMS} />
          <Button nativeButton={false} render={<Link href="/admin/cars/new" />} className="h-9">
            <PlusIcon data-icon="inline-start" /> Add car
          </Button>
        </>
      }
      renderMobileCard={(car) => (
        <MobileListCard
          leading={<Thumb car={car} />}
          title={`${car.year} ${car.make} ${car.model}`}
          subtitle={
            <>
              <span className="font-mono">{formatPrice(car.price)}</span> · {car.location} · {car.status}
            </>
          }
          actions={<Actions car={car} />}
        />
      )}
    />
  );
}
