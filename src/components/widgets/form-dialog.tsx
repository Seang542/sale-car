"use client";

// Ported from stmtl-web (src/components/widgets/form-dialog.tsx), Radix → Base UI.

import { useRef, useState, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LoadingButton, PendingFieldset } from "@/components/widgets/form-pending";
import { cn } from "@/lib/utils";

interface FormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** May return a promise: the dialog stays locked (fields disabled, spinner, repeat submits dropped) until it settles. */
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void | Promise<unknown>;
  /** The caller's own "saving" flag, for work that outlives `onSubmit`. */
  loading?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  showFooter?: boolean;
  showSubmit?: boolean;
  submitVariant?: ComponentProps<typeof Button>["variant"];
  submitIcon?: ReactNode;
  className?: string;
  /** Extra footer content on the left (e.g. a Delete button) */
  footerStart?: ReactNode;
}

export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSubmit,
  loading = false,
  submitLabel = "Save",
  cancelLabel = "Cancel",
  showFooter = true,
  showSubmit = true,
  submitVariant,
  submitIcon,
  className,
  footerStart,
}: FormDialogProps) {
  // `loading` only flips after the caller re-renders, so a second Enter in the same tick
  // would still get through. The ref drops it immediately.
  const [pending, setPending] = useState(false);
  const submitLock = useRef(false);
  const busy = loading || pending;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!onSubmit || submitLock.current || loading) return;
    submitLock.current = true;
    setPending(true);
    try {
      await onSubmit(e);
    } finally {
      submitLock.current = false;
      setPending(false);
    }
  };

  // Refuse any close while a request is in flight.
  const handleOpenChange = (next: boolean) => {
    if (busy && !next) return;
    onOpenChange(next);
  };

  const content = (
    <>
      <DialogHeader>
        <DialogTitle className="font-heading text-base font-bold">{title}</DialogTitle>
        {description && <DialogDescription className="text-xs">{description}</DialogDescription>}
      </DialogHeader>

      <div className="max-h-[60vh] min-w-0 overflow-auto py-2">
        <PendingFieldset pending={busy} restoreFocus={open}>
          {children}
        </PendingFieldset>
      </div>

      {showFooter && (
        <DialogFooter className="grid grid-cols-2 gap-2 pt-2 sm:flex [&_button]:h-10 sm:[&_button]:h-8 [&>*:only-child]:col-span-2">
          {footerStart && <div className="col-span-2 flex sm:mr-auto">{footerStart}</div>}
          <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={busy}>
            <X className="size-3" />
            {cancelLabel}
          </Button>
          {showSubmit && (
            <LoadingButton type="submit" variant={submitVariant} loading={busy} icon={submitIcon ?? <Save className="size-3" />} spinnerClassName="size-3">
              {submitLabel}
            </LoadingButton>
          )}
        </DialogFooter>
      )}
    </>
  );

  return (
    // Clicking outside never closes a form (avoids losing typed input); Escape is refused while busy.
    <Dialog open={open} onOpenChange={handleOpenChange} disablePointerDismissal>
      <DialogContent className={cn("sm:max-w-lg", className)} showCloseButton={false}>
        {onSubmit ? (
          <form onSubmit={handleSubmit} className="min-w-0">
            {content}
          </form>
        ) : (
          content
        )}
      </DialogContent>
    </Dialog>
  );
}
