"use client";

import { useRef } from "react";
import type { CarStatus } from "@/db/schema";
import { setCarStatus } from "../actions";

const OPTIONS: { value: CarStatus; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "available", label: "Available" },
  { value: "reserved", label: "Reserved" },
  { value: "sold", label: "Sold" },
];

/** Changing the dropdown saves immediately. */
export function StatusSelect({ carId, status }: { carId: string; status: CarStatus }) {
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <form ref={formRef} action={setCarStatus}>
      <input type="hidden" name="id" value={carId} />
      <select
        name="status"
        defaultValue={status}
        aria-label="Change status"
        onChange={() => formRef.current?.requestSubmit()}
        className="h-7 rounded-md border border-input bg-transparent px-1.5 text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </form>
  );
}
