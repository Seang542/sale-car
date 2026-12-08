"use client";

/* eslint-disable @next/next/no-img-element -- logos are served by our own /uploads route */
import { useMemo, useState } from "react";
import { PencilIcon, PlusIcon } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { DataTable, MobileListCard, type Column } from "@/components/widgets/data-table";
import { FormDialog } from "@/components/widgets/form-dialog";
import { IconAction } from "@/components/widgets/icon-action";
import type { Brand } from "@/db/schema";
import type { PageMeta } from "@/lib/pagination";
import type { SortDirection } from "@/lib/list-params";
import { deleteBrand, saveBrand } from "../actions";
import { ConfirmDelete } from "../cars/confirm-delete";
import { ImageUpload } from "../cars/image-upload";

type Row = { brand: Brand; carCount: number };

function Logo({ brand }: { brand: Brand }) {
  return (
    <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-md border bg-white">
      {brand.logoPath ? (
        <img src={brand.logoPath} alt="" className="size-full object-contain p-1" />
      ) : (
        <span className="font-heading text-xs font-bold text-neutral-600">{brand.name[0]}</span>
      )}
    </span>
  );
}

/** Add / edit brand in a FormDialog (ported from stmtl-web). `brand` undefined = add. */
function BrandDialog({ open, onOpenChange, brand }: { open: boolean; onOpenChange: (o: boolean) => void; brand?: Brand }) {
  return (
    <FormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={brand ? `Edit ${brand.name}` : "Add brand"}
      description="The logo is saved as a file in the project's uploads/brands folder."
      submitLabel={brand ? "Save changes" : "Add brand"}
      onSubmit={async (e) => {
        const fd = new FormData(e.currentTarget);
        const res = await saveBrand({ ok: false }, fd);
        if (res.ok) {
          toast.success(res.message ?? "Saved");
          onOpenChange(false);
        } else {
          toast.error(res.message ?? "Could not save");
        }
      }}
    >
      {brand && <input type="hidden" name="id" value={brand.id} />}
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="brand-name">Name</FieldLabel>
          <Input id="brand-name" name="name" defaultValue={brand?.name} required maxLength={50} placeholder="e.g. Hyundai" className="h-10" />
          {brand && <FieldDescription>Renaming also updates every car of this brand.</FieldDescription>}
        </Field>
        <Field>
          <FieldLabel>Logo</FieldLabel>
          <ImageUpload name="logoPath" kind="brands" defaultValue={brand?.logoPath ?? ""} />
        </Field>
      </FieldGroup>
    </FormDialog>
  );
}

function Actions({ row, onEdit }: { row: Row; onEdit: (b: Brand) => void }) {
  return (
    <div className="flex items-center justify-end gap-0.5">
      <IconAction label="Edit" onClick={() => onEdit(row.brand)}>
        <PencilIcon className="size-4" />
      </IconAction>
      <ConfirmDelete
        id={row.brand.id}
        action={deleteBrand}
        title={`Delete brand ${row.brand.name}?`}
        description={
          row.carCount > 0
            ? `${row.carCount} car(s) use this brand. They are kept but will show a letter instead of a logo.`
            : "The logo file is deleted too."
        }
        successMessage="Brand deleted"
      />
    </div>
  );
}

export function BrandsTable({ data, meta, sort, dir }: { data: Row[]; meta: PageMeta; sort: string; dir: SortDirection }) {
  // undefined = closed, null = adding, Brand = editing
  const [editing, setEditing] = useState<Brand | null | undefined>(undefined);

  const columns = useMemo<Column<Row>[]>(
    () => [
      {
        key: "name",
        header: "Brand",
        sortable: true,
        render: ({ brand }) => (
          <div className="flex items-center gap-3">
            <Logo brand={brand} />
            <span className="font-medium text-foreground">{brand.name}</span>
          </div>
        ),
      },
      { key: "carCount", header: "Cars", sortable: true, className: "w-20", render: ({ carCount }) => <span className="font-mono">{carCount}</span> },
      {
        key: "createdAt",
        header: "Added",
        sortable: true,
        className: "w-28",
        hideOnMobile: true,
        render: ({ brand }) => <span className="text-muted-foreground">{format(brand.createdAt, "dd/MM/yyyy")}</span>,
      },
      { key: "actions", header: "", className: "w-24 text-right", render: (row) => <Actions row={row} onEdit={setEditing} /> },
    ],
    [],
  );

  return (
    <>
      <DataTable
        data={data}
        columns={columns}
        meta={meta}
        sort={sort}
        dir={dir}
        getRowKey={(r) => r.brand.id}
        searchPlaceholder="Search brands…"
        emptyText="No brands"
        filters={
          <Button className="h-9" onClick={() => setEditing(null)}>
            <PlusIcon data-icon="inline-start" /> Add brand
          </Button>
        }
        renderMobileCard={(row) => (
          <MobileListCard
            leading={<Logo brand={row.brand} />}
            title={row.brand.name}
            subtitle={`${row.carCount} cars`}
            actions={<Actions row={row} onEdit={setEditing} />}
          />
        )}
      />
      {editing !== undefined && (
        <BrandDialog key={editing?.id ?? "new"} open onOpenChange={(o) => !o && setEditing(undefined)} brand={editing ?? undefined} />
      )}
    </>
  );
}
