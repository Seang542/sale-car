import { Badge } from "@/components/ui/badge";
import type { CarStatus } from "@/db/schema";

const styles: Record<CarStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; className?: string }> = {
  draft: { label: "Draft", variant: "outline" },
  available: { label: "Available", variant: "outline", className: "border-success/40 text-success" },
  reserved: { label: "Reserved", variant: "secondary", className: "bg-amber-500 text-white dark:bg-amber-400 dark:text-neutral-900" },
  sold: { label: "Sold", variant: "destructive" },
};

/** Status pill. Customers only see it for reserved/sold; pass `always` to show every status (admin). */
export function StatusBadge({ status, always = false, className }: { status: CarStatus; always?: boolean; className?: string }) {
  if (!always && (status === "available" || status === "draft")) return null;
  const s = styles[status];
  return (
    <Badge variant={s.variant} className={[s.className, className].filter(Boolean).join(" ")}>
      {s.label}
    </Badge>
  );
}
