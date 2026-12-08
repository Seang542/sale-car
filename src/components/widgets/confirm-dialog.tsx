"use client";

// Ported from stmtl-web (src/components/dialog/confirm.dialog.tsx), Radix → Base UI.

import { useRef } from "react";
import { Check, Loader2, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** May return a promise; repeat clicks are ignored until it settles. */
  onConfirm: () => void | Promise<unknown>;
  variant?: "destructive" | "default";
  loading?: boolean;
  className?: string;
  /** Extra content between the header and the footer, e.g. a remark field */
  children?: React.ReactNode;
  confirmDisabled?: boolean;
  /** When false the dialog stays open after confirm; the caller closes it on success */
  closeOnConfirm?: boolean;
  confirmIcon?: React.ReactNode;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title = "Are you sure?",
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  variant = "destructive",
  loading = false,
  className,
  children,
  confirmDisabled = false,
  closeOnConfirm = true,
  confirmIcon,
}: ConfirmDialogProps) {
  const confirmInFlightRef = useRef(false);

  const handleConfirm = () => {
    if (loading || confirmDisabled || confirmInFlightRef.current) return;
    confirmInFlightRef.current = true;
    Promise.resolve(onConfirm())
      .then(
        () => closeOnConfirm && onOpenChange(false),
        () => {},
      )
      .finally(() => {
        confirmInFlightRef.current = false;
      });
  };

  return (
    <AlertDialog open={open} onOpenChange={(next) => !loading && onOpenChange(next)}>
      <AlertDialogContent className={className}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description &&
            (typeof description === "string" ? (
              <AlertDialogDescription className="w-full">{description}</AlertDialogDescription>
            ) : (
              // Rich descriptions may contain block elements, which can't live inside the default <p>
              <AlertDialogDescription render={<div />} className="w-full">
                {description}
              </AlertDialogDescription>
            ))}
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter className="grid grid-cols-2 gap-2 sm:flex [&_button]:min-h-10 sm:[&_button]:min-h-8">
          <AlertDialogCancel disabled={loading}>
            <X className="size-3" />
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction
            variant={variant === "destructive" ? "destructive" : "default"}
            className={variant === "destructive" ? "bg-destructive text-white hover:bg-destructive/90" : undefined}
            onClick={handleConfirm}
            disabled={loading || confirmDisabled}
          >
            {loading ? <Loader2 className="size-3 animate-spin" /> : (confirmIcon ?? <Check className="size-3" />)}
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
