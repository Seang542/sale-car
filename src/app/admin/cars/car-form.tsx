"use client";

import { useActionState, useId } from "react";
import Link from "next/link";
import { Loader2Icon } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { Car } from "@/db/schema";
import { saveCar, type CarFormState } from "../actions";
import { ImageUpload } from "./image-upload";

const SELECTS = {
  fuel: { label: "Fuel", values: ["Petrol", "Diesel", "Hybrid", "Electric"] },
  transmission: { label: "Gearbox", values: ["Auto", "Manual"] },
  body: { label: "Body type", values: ["Sedan", "SUV", "Pickup", "Hatchback", "EV"] },
  condition: { label: "Condition", values: ["New", "Used"] },
} as const;

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft", hint: "Hidden from the website" },
  { value: "available", label: "Available", hint: "Listed, customers can book" },
  { value: "reserved", label: "Reserved", hint: "Listed, booking closed" },
  { value: "sold", label: "Sold", hint: "Removed from listings" },
] as const;

type ErrorKey = keyof NonNullable<CarFormState["errors"]>;

export function CarForm({ car, brands }: { car?: Car; brands: string[] }) {
  const makes = car && !brands.includes(car.make) ? [car.make, ...brands] : brands;
  const [state, action, pending] = useActionState<CarFormState, FormData>(saveCar, { ok: false });
  const id = useId();
  const errorOf = (k: ErrorKey) => state.errors?.[k]?.map((message) => ({ message }));
  const invalid = (k: ErrorKey) => !!state.errors?.[k]?.length;

  return (
    <form action={action}>
      {car && <input type="hidden" name="id" value={car.id} />}
      {car && <input type="hidden" name="hue" value={car.hue} />}

      <FieldGroup>
        <FieldSet>
          <FieldLegend>Car details</FieldLegend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field data-invalid={invalid("make")}>
              <FieldLabel htmlFor={`${id}-make`}>Make</FieldLabel>
              <ChoiceSelect id={`${id}-make`} name="make" values={makes} defaultValue={car?.make ?? makes[0]} placeholder="Select a brand" />
              {makes.length === 0 && (
                <FieldDescription>
                  Add a brand first in <Link href="/admin/brands">Brands</Link>.
                </FieldDescription>
              )}
              <FieldError errors={errorOf("make")} />
            </Field>
            <TextField id={`${id}-model`} name="model" label="Model" defaultValue={car?.model} placeholder="e.g. Hilux Revo" errors={errorOf("model")} />
            <TextField
              id={`${id}-year`}
              name="year"
              label="Year"
              type="number"
              defaultValue={car?.year ?? new Date().getFullYear()}
              placeholder="e.g. 2024"
              errors={errorOf("year")}
            />
            <TextField id={`${id}-price`} name="price" label="Price (USD)" type="number" min={1} defaultValue={car?.price} placeholder="e.g. 35000" errors={errorOf("price")} />
            <TextField
              id={`${id}-mileage`}
              name="mileageKm"
              label="Mileage (km)"
              type="number"
              min={0}
              defaultValue={car?.mileageKm ?? 0}
              placeholder="0 for a new car"
              errors={errorOf("mileageKm")}
            />
            <TextField
              id={`${id}-location`}
              name="location"
              label="Location"
              defaultValue={car?.location ?? "Vientiane"}
              placeholder="e.g. Vientiane"
              errors={errorOf("location")}
            />
            {(Object.keys(SELECTS) as (keyof typeof SELECTS)[]).map((key) => (
              <Field key={key} data-invalid={invalid(key)}>
                <FieldLabel htmlFor={`${id}-${key}`}>{SELECTS[key].label}</FieldLabel>
                <ChoiceSelect
                  id={`${id}-${key}`}
                  name={key}
                  values={SELECTS[key].values}
                  defaultValue={car?.[key] ?? SELECTS[key].values[0]}
                  placeholder={`Select ${SELECTS[key].label.toLowerCase()}`}
                />
                <FieldError errors={errorOf(key)} />
              </Field>
            ))}
          </div>
        </FieldSet>

        <FieldSet>
          <FieldLegend>Status</FieldLegend>
          <RadioGroup name="status" defaultValue={car?.status ?? "available"} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {STATUS_OPTIONS.map((s) => (
              <FieldLabel key={s.value} htmlFor={`${id}-status-${s.value}`}>
                <Field orientation="horizontal">
                  <RadioGroupItem value={s.value} id={`${id}-status-${s.value}`} />
                  <div className="grid gap-0.5">
                    <span className="font-medium">{s.label}</span>
                    <FieldDescription>{s.hint}</FieldDescription>
                  </div>
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
          <FieldError errors={errorOf("status")} />
        </FieldSet>

        <Field data-invalid={invalid("imageUrl")}>
          <FieldLabel>Photo</FieldLabel>
          <ImageUpload name="imageUrl" defaultValue={car?.imageUrl ?? ""} />
          <FieldError errors={errorOf("imageUrl")} />
        </Field>

        <Field data-invalid={invalid("description")}>
          <FieldLabel htmlFor={`${id}-description`}>Description</FieldLabel>
          <Textarea
            id={`${id}-description`}
            name="description"
            defaultValue={car?.description ?? ""}
            rows={4}
            placeholder="Service history, options, condition…"
          />
          <FieldError errors={errorOf("description")} />
        </Field>

        <Field orientation="horizontal">
          <Switch id={`${id}-featured`} name="featured" defaultChecked={car?.featured} />
          <FieldLabel htmlFor={`${id}-featured`}>Feature on homepage</FieldLabel>
        </Field>

        {state.message && !state.ok && (
          <Alert variant="destructive">
            <AlertDescription>{state.message}</AlertDescription>
          </Alert>
        )}

        <Field orientation="horizontal">
          <Button type="submit" size="lg" className="h-10 px-5" disabled={pending}>
            {pending && <Loader2Icon className="animate-spin" />}
            {car ? "Save changes" : "Add car"}
          </Button>
          <Button variant="outline" size="lg" className="h-10" nativeButton={false} render={<Link href="/admin/cars" />}>
            Cancel
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}

function TextField({
  id,
  label,
  errors,
  ...input
}: { id: string; label: string; errors?: { message: string }[] } & React.ComponentProps<typeof Input>) {
  return (
    <Field data-invalid={!!errors?.length}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input id={id} required className="h-10" aria-invalid={!!errors?.length} {...input} />
      <FieldError errors={errors} />
    </Field>
  );
}

/** shadcn Select that submits with the form via `name`. */
function ChoiceSelect({
  id,
  name,
  values,
  defaultValue,
  placeholder,
}: {
  id: string;
  name: string;
  values: readonly string[];
  defaultValue?: string;
  placeholder: string;
}) {
  const items = values.map((v) => ({ value: v, label: v }));
  return (
    <Select name={name} items={items} defaultValue={defaultValue} required>
      <SelectTrigger id={id} className="w-full data-[size=default]:h-10">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
