"use client";

import { useActionState, useEffect, useState } from "react";
import { CalendarCheckIcon, CheckCircle2Icon } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DateInput } from "@/components/widgets/date-input";
import { LoadingButton } from "@/components/widgets/form-pending";
import { useSession } from "@/lib/auth-client";
import { createBooking, type BookingState } from "./actions";

export function BookingForm({ carId }: { carId: string }) {
  const [type, setType] = useState("test_drive");
  const { data: session } = useSession();
  const [preferredAt, setPreferredAt] = useState("");
  const [state, formAction, pending] = useActionState<BookingState, FormData>(createBooking, { ok: false });

  useEffect(() => {
    if (state.ok && state.message) toast.success(state.message);
    else if (!state.ok && state.message) toast.error(state.message);
  }, [state]);

  if (state.ok) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl bg-accent p-8 text-center text-accent-foreground">
        <CheckCircle2Icon className="size-10" />
        <p className="font-heading text-lg font-bold">Request sent</p>
        <p className="text-sm">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} key={session?.user.id ?? "guest"}>
      <FieldGroup className="gap-4">
      <input type="hidden" name="carId" value={carId} />
      <input type="hidden" name="type" value={type} />

      <Tabs value={type} onValueChange={(v) => setType(String(v))}>
        <TabsList className="w-full">
          <TabsTrigger value="test_drive">Test drive</TabsTrigger>
          <TabsTrigger value="general">Ask a question</TabsTrigger>
        </TabsList>
      </Tabs>

      <FormField id="name" label="Full name" error={state.errors?.name}>
        <Input id="name" name="name" autoComplete="name" required className="h-10" defaultValue={session?.user.name} placeholder="Your full name" />
      </FormField>
      <FormField id="phone" label="Phone" error={state.errors?.phone}>
        <Input id="phone" name="phone" type="tel" autoComplete="tel" required className="h-10" placeholder="e.g. 020 5555 1234" />
      </FormField>
      <FormField id="email" label="Email (optional)" error={state.errors?.email}>
        <Input id="email" name="email" type="email" autoComplete="email" className="h-10" defaultValue={session?.user.email?.endsWith("@salecar.local") ? "" : session?.user.email} placeholder="you@example.com" />
      </FormField>
      {type === "test_drive" && (
        <FormField id="preferredAt" label="Preferred date & time" error={state.errors?.preferredAt}>
          <DateInput
            id="preferredAt"
            name="preferredAt"
            value={preferredAt}
            onChange={setPreferredAt}
            showTime
            minDate={new Date()}
            placeholder="dd/mm/yyyy"
            aria-invalid={!!state.errors?.preferredAt}
          />
        </FormField>
      )}
      <FormField id="message" label={type === "test_drive" ? "Notes (optional)" : "Your question"} error={state.errors?.message}>
        <Input id="message" name="message" className="h-10" placeholder={type === "test_drive" ? "e.g. I'd like to try the highway" : "e.g. Is the price negotiable?"} />
      </FormField>

      <LoadingButton type="submit" size="lg" className="h-11" loading={pending} icon={<CalendarCheckIcon />}>
        {type === "test_drive" ? "Book test drive" : "Send question"}
      </LoadingButton>
      </FieldGroup>
    </form>
  );
}

function FormField({ id, label, error, children }: { id: string; label: string; error?: string[]; children: React.ReactNode }) {
  return (
    <Field data-invalid={!!error?.length}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children}
      <FieldError errors={error?.map((message) => ({ message }))} />
    </Field>
  );
}
