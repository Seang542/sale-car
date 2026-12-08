"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

/** Icon button with a tooltip, used in table action columns (same look as stmtl-web). */
export function IconAction({
  label,
  onClick,
  href,
  destructive,
  disabled,
  className,
  children,
}: {
  label: string;
  onClick?: () => void;
  href?: string;
  destructive?: boolean;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const classes = cn("size-8", destructive && "text-destructive hover:bg-destructive/10 hover:text-destructive", className);
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          href ? (
            <Button variant="ghost" size="icon" className={classes} aria-label={label} nativeButton={false} render={<Link href={href} />} />
          ) : (
            <Button variant="ghost" size="icon" className={classes} aria-label={label} onClick={onClick} disabled={disabled} />
          )
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
