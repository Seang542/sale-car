"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { CalendarClockIcon, PhoneIcon } from "lucide-react";
import { format, parse } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DataTable, MobileListCard, UrlSelectFilter, type Column } from "@/components/widgets/data-table";
import type { Inquiry } from "@/db/schema";
import type { PageMeta } from "@/lib/pagination";
import type { SortDirection } from "@/lib/list-params";
import { setInquiryStatus } from "../actions";

type Row = { inquiry: Inquiry; car: { id: string; make: string; model: string; year: number } | null };

const TYPE_LABEL = { test_drive: "Test drive", valuation: "Valuation", general: "Question" } as const;
const STATUS_ITEMS = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "closed", label: "Closed" },
];

/** "2026-12-12 10:00:00" (local showroom time) → "12/12/2026 10:00" */
export function formatPreferred(value: string | null) {
  if (!value) return null;
  const d = parse(value.slice(0, 19).replace("T", " "), "yyyy-MM-dd HH:mm:ss", new Date());
  return isNaN(d.getTime()) ? value : format(d, "dd/MM/yyyy HH:mm");
}

function InquiryStatusSelect({ id, status }: { id: string; status: Inquiry["status"] }) {
  const [value, setValue] = useState<string>(status);
  const [pending, startTransition] = useTransition();
  return (
    <Select
      items={STATUS_ITEMS}
      value={value}
      disabled={pending}
      onValueChange={(next) => {
        if (!next || next === value) return;
        setValue(next as string);
        startTransition(async () => {
          const fd = new FormData();
          fd.set("id", id);
          fd.set("status", next as string);
          await setInquiryStatus(fd);
        });
      }}
    >
      <SelectTrigger size="sm" className="w-28" aria-label="Change status">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUS_ITEMS.map((s) => (
          <SelectItem key={s.value} value={s.value}>
            {s.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function InquiriesTable({ data, meta, sort, dir }: { data: Row[]; meta: PageMeta; sort: string; dir: SortDirection }) {
  const columns = useMemo<Column<Row>[]>(
    () => [
      {
        key: "name",
        header: "Customer",
        sortable: true,
        className: "w-1/5",
        render: ({ inquiry }) => (
          <div className="flex flex-col">
            <span className="font-medium text-foreground">
              {inquiry.name} {inquiry.userId && <Badge variant="outline" className="ml-1 h-4 px-1 text-[10px]">Member</Badge>}
            </span>
            <a href={`tel:${inquiry.phone}`} className="w-fit font-mono text-primary hover:underline">
              {inquiry.phone}
            </a>
            {inquiry.email && <span className="text-muted-foreground">{inquiry.email}</span>}
          </div>
        ),
      },
      {
        key: "type",
        header: "Request",
        sortable: true,
        render: ({ inquiry, car }) => (
          <div className="flex max-w-sm flex-col whitespace-normal">
            <span className="font-medium">{TYPE_LABEL[inquiry.type]}</span>
            {car && (
              <Link href={`/cars/${car.id}`} className="w-fit text-primary hover:underline">
                {car.year} {car.make} {car.model}
              </Link>
            )}
            {inquiry.message && <span className="text-muted-foreground">{inquiry.message}</span>}
          </div>
        ),
      },
      {
        key: "preferredAt",
        header: "Preferred time",
        sortable: true,
        className: "w-36",
        render: ({ inquiry }) => formatPreferred(inquiry.preferredAt) ?? <span className="text-muted-foreground">—</span>,
      },
      {
        key: "createdAt",
        header: "Received",
        sortable: true,
        className: "w-32",
        hideOnMobile: true,
        render: ({ inquiry }) => <span className="text-muted-foreground">{format(inquiry.createdAt, "dd/MM/yyyy HH:mm")}</span>,
      },
      {
        key: "status",
        header: "Status",
        sortable: true,
        className: "w-32",
        render: ({ inquiry }) => <InquiryStatusSelect key={inquiry.status} id={inquiry.id} status={inquiry.status} />,
      },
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
      getRowKey={(r) => r.inquiry.id}
      searchPlaceholder="Search name, phone, email, car…"
      emptyText="No inquiries"
      filters={<UrlSelectFilter param="status" label="Statuses" options={STATUS_ITEMS} />}
      renderMobileCard={({ inquiry, car }) => (
        <MobileListCard
          leading={<PhoneIcon />}
          title={
            <>
              {inquiry.name} · {TYPE_LABEL[inquiry.type]}
            </>
          }
          subtitle={
            <>
              <a href={`tel:${inquiry.phone}`} className="font-mono text-primary">
                {inquiry.phone}
              </a>
              {car && ` · ${car.make} ${car.model}`}
              {inquiry.preferredAt && (
                <span className="flex items-center gap-1">
                  <CalendarClockIcon className="size-3" /> {formatPreferred(inquiry.preferredAt)}
                </span>
              )}
            </>
          }
          actions={<InquiryStatusSelect key={inquiry.status} id={inquiry.id} status={inquiry.status} />}
        />
      )}
    />
  );
}
