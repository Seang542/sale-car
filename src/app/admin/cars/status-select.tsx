"use client";

import { useState, useTransition } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { CarStatus } from "@/db/schema";
import { setCarStatus } from "../actions";

export const STATUS_ITEMS: { value: CarStatus; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "available", label: "Available" },
  { value: "reserved", label: "Reserved" },
  { value: "sold", label: "Sold" },
];

/** shadcn Select that saves the car's status as soon as it changes. */
export function StatusSelect({ carId, status }: { carId: string; status: CarStatus }) {
  const [value, setValue] = useState<CarStatus>(status);
  const [pending, startTransition] = useTransition();

  return (
    <Select
      items={STATUS_ITEMS}
      value={value}
      disabled={pending}
      onValueChange={(next) => {
        if (!next || next === value) return;
        setValue(next as CarStatus);
        startTransition(async () => {
          const fd = new FormData();
          fd.set("id", carId);
          fd.set("status", next as string);
          await setCarStatus(fd);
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
