"use client";

import { useActionState, useEffect } from "react";
import { Loader2Icon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { Brand } from "@/db/schema";
import { deleteBrand, saveBrand, type BrandFormState } from "../actions";
import { ConfirmSubmit } from "../cars/confirm-submit";
import { ImageUpload } from "../cars/image-upload";

function useBrandAction() {
  const [state, action, pending] = useActionState<BrandFormState, FormData>(saveBrand, { ok: false });
  useEffect(() => {
    if (!state.message) return;
    if (state.ok) toast.success(state.message);
    else toast.error(state.message);
  }, [state]);
  return { state, action, pending };
}

export function NewBrandForm() {
  const { state, action, pending } = useBrandAction();
  return (
    <Card>
      <CardContent>
        {/* remount after a successful save to clear the fields */}
        <form key={state.savedAt ?? 0} action={action} className="flex flex-wrap items-center gap-4">
          <ImageUpload name="logoPath" kind="brands" />
          <Input name="name" placeholder="Brand name, e.g. Hyundai" required className="h-10 w-56" />
          <Button type="submit" className="h-10" disabled={pending}>
            {pending ? <Loader2Icon className="animate-spin" /> : <PlusIcon />} Add brand
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export function BrandRow({ brand, carCount }: { brand: Brand; carCount: number }) {
  const { action, pending } = useBrandAction();
  return (
    <Card className="py-4">
      <CardContent className="flex flex-wrap items-center gap-4">
        <form action={action} className="flex flex-1 flex-wrap items-center gap-4">
          <input type="hidden" name="id" value={brand.id} />
          <ImageUpload name="logoPath" kind="brands" defaultValue={brand.logoPath ?? ""} />
          <div className="grid gap-1">
            <Input name="name" defaultValue={brand.name} required className="h-10 w-56" placeholder="Brand name" />
            <p className="text-xs text-muted-foreground">{carCount} cars</p>
          </div>
          <Button type="submit" variant="outline" className="h-10" disabled={pending}>
            {pending && <Loader2Icon className="animate-spin" />} Save
          </Button>
        </form>
        <form action={deleteBrand}>
          <input type="hidden" name="id" value={brand.id} />
          <ConfirmSubmit label={`Delete brand ${brand.name}?`}>
            <Trash2Icon />
          </ConfirmSubmit>
        </form>
      </CardContent>
    </Card>
  );
}
