"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/** Two-step delete: first click arms the button, second click submits (no browser confirm() dialog). */
export function ConfirmSubmit({ label, children }: { label: string; children: React.ReactNode }) {
  const [armed, setArmed] = useState(false);

  if (!armed) {
    return (
      <Button type="button" variant="ghost" size="icon-sm" aria-label={label} title={label} onClick={() => setArmed(true)}>
        {children}
      </Button>
    );
  }
  return (
    <Button type="submit" variant="destructive" size="sm" onBlur={() => setArmed(false)} autoFocus>
      Confirm delete
    </Button>
  );
}
