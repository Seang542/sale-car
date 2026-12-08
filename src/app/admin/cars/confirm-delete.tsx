"use client";

import { useState, useTransition } from "react";
import { Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/widgets/confirm-dialog";
import { IconAction } from "@/components/widgets/icon-action";

/** Trash icon with tooltip → ConfirmDialog → server action called with { id }. */
export function ConfirmDelete({
  id,
  title,
  description = "This can't be undone.",
  action,
  successMessage = "Deleted",
}: {
  id: string;
  title: string;
  description?: string;
  action: (formData: FormData) => Promise<void>;
  successMessage?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <IconAction label="Delete" destructive onClick={() => setOpen(true)}>
        <Trash2Icon className="size-4" />
      </IconAction>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        description={description}
        confirmLabel="Delete"
        loading={pending}
        onConfirm={() =>
          new Promise<void>((resolve, reject) =>
            startTransition(async () => {
              try {
                const fd = new FormData();
                fd.set("id", id);
                await action(fd);
                toast.success(successMessage);
                resolve();
              } catch (err) {
                toast.error("Delete failed. Please try again.");
                reject(err);
              }
            }),
          )
        }
      />
    </>
  );
}
