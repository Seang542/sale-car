"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Car } from "@/db/schema";
import { saveCar, type CarFormState } from "../actions";
import { ImageUpload } from "./image-upload";

const selects = {
  fuel: ["Petrol", "Diesel", "Hybrid", "Electric"],
  transmission: ["Auto", "Manual"],
  body: ["Sedan", "SUV", "Pickup", "Hatchback", "EV"],
  condition: ["New", "Used"],
} as const;

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft", hint: "Hidden from the website" },
  { value: "available", label: "Available", hint: "Listed, bookable" },
  { value: "reserved", label: "Reserved", hint: "Listed, booking closed" },
  { value: "sold", label: "Sold", hint: "Removed from listings" },
] as const;

const nativeSelect =
  "h-10 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30";

export function CarForm({ car, brands }: { car?: Car; brands: string[] }) {
  const makes = car && !brands.includes(car.make) ? [car.make, ...brands] : brands;
  const [state, action, pending] = useActionState<CarFormState, FormData>(saveCar, { ok: false });
  const err = (k: keyof NonNullable<CarFormState["errors"]>) => state.errors?.[k]?.[0];

  return (
    <form action={action} className="grid gap-6">
      {car && <input type="hidden" name="id" value={car.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Make" error={err("make")}>
          <select name="make" defaultValue={car?.make ?? makes[0]} required className={nativeSelect}>
            {makes.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          {makes.length === 0 && (
            <p className="text-xs text-muted-foreground">
              Add a brand first in <Link href="/admin/brands" className="text-primary underline">Brands</Link>.
            </p>
          )}
        </Field>
        <Field label="Model" error={err("model")}>
          <Input name="model" defaultValue={car?.model} required className="h-10" placeholder="Hilux Revo" />
        </Field>
        <Field label="Year" error={err("year")}>
          <Input name="year" type="number" defaultValue={car?.year ?? new Date().getFullYear()} required className="h-10" placeholder="e.g. 2024" />
        </Field>
        <Field label="Price (USD)" error={err("price")}>
          <Input name="price" type="number" min={1} defaultValue={car?.price} required className="h-10" placeholder="e.g. 35000" />
        </Field>
        <Field label="Mileage (km)" error={err("mileageKm")}>
          <Input name="mileageKm" type="number" min={0} defaultValue={car?.mileageKm ?? 0} required className="h-10" placeholder="0 for a new car" />
        </Field>
        <Field label="Location" error={err("location")}>
          <Input name="location" defaultValue={car?.location ?? "Vientiane"} required className="h-10" placeholder="e.g. Vientiane" />
        </Field>
        {(Object.keys(selects) as (keyof typeof selects)[]).map((key) => (
          <Field key={key} label={key[0].toUpperCase() + key.slice(1)} error={err(key)}>
            <select name={key} defaultValue={car?.[key] ?? selects[key][0]} className={nativeSelect}>
              {selects[key].map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </Field>
        ))}
      </div>

      <Field label="Status" error={err("status")}>
        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((s) => (
            <label
              key={s.value}
              className="flex cursor-pointer items-start gap-2 rounded-lg border p-3 text-sm has-checked:border-primary has-checked:bg-accent"
            >
              <input type="radio" name="status" value={s.value} defaultChecked={(car?.status ?? "available") === s.value} className="mt-0.5 accent-primary" />
              <span>
                <span className="font-medium">{s.label}</span>
                <span className="block text-xs text-muted-foreground">{s.hint}</span>
              </span>
            </label>
          ))}
        </div>
      </Field>

      <Field label="Photo" error={err("imageUrl")}>
        <ImageUpload name="imageUrl" defaultValue={car?.imageUrl ?? ""} />
      </Field>

      <Field label="Description" error={err("description")}>
        <Textarea name="description" defaultValue={car?.description ?? ""} rows={4} placeholder="Service history, options, condition…" />
      </Field>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm">
          <Switch name="featured" defaultChecked={car?.featured} /> Feature on homepage
        </label>

        {car && <input type="hidden" name="hue" value={car.hue} />}
      </div>

      {state.message && !state.ok && <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.message}</p>}

      <div className="flex gap-2">
        <Button type="submit" size="lg" className="h-10 px-5" disabled={pending}>
          {pending && <Loader2Icon className="animate-spin" />}
          {car ? "Save changes" : "Add car"}
        </Button>
        <Button variant="outline" size="lg" className="h-10" nativeButton={false} render={<Link href="/admin/cars" />}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
