"use client";

// Ported from stmtl-web (src/components/widgets/form-pending.tsx).

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Disables every native field inside it while `pending`, so nothing can be edited mid-request.
 * Remembers the last focused control and puts focus back when the wait ends.
 * Only native controls are disabled by a fieldset: give Base UI Selects an explicit `disabled` too.
 */
export function PendingFieldset({
  pending = false,
  restoreFocus = true,
  className,
  onFocusCapture,
  ...props
}: ComponentProps<"fieldset"> & { pending?: boolean; restoreFocus?: boolean }) {
  const lastFocused = useRef<HTMLElement | null>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && restoreFocus) {
      const target = lastFocused.current;
      const focusLost = !document.activeElement || document.activeElement === document.body;
      if (target && target.isConnected && focusLost) target.focus();
    }
    wasPending.current = pending;
  }, [pending, restoreFocus]);

  return (
    <fieldset
      disabled={pending}
      aria-busy={pending || undefined}
      onFocusCapture={(event) => {
        lastFocused.current = event.target as HTMLElement;
        onFocusCapture?.(event);
      }}
      className={cn("m-0 min-w-0 border-0 p-0", className)}
      {...props}
    />
  );
}

/**
 * Button that shows a spinner and ignores clicks while `loading`.
 * `icon` is the idle leading icon; `loadingLabel` optionally replaces the text while loading.
 */
export function LoadingButton({
  loading = false,
  loadingLabel,
  icon,
  spinnerClassName,
  disabled,
  size,
  className,
  children,
  ...props
}: ComponentProps<typeof Button> & {
  loading?: boolean;
  loadingLabel?: string;
  icon?: ReactNode;
  spinnerClassName?: string;
}) {
  const iconOnly = typeof size === "string" && size.startsWith("icon");
  return (
    <Button
      size={size}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(loading && "disabled:opacity-100", className)}
      {...props}
    >
      {loading ? <Loader2 className={cn("animate-spin", spinnerClassName)} /> : icon}
      {loading && iconOnly ? null : loading && loadingLabel ? loadingLabel : children}
    </Button>
  );
}
