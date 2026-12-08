/* eslint-disable @next/next/no-img-element -- uploaded files are served from /uploads by our own route */
import { CarFrontIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Car photo if uploaded, otherwise a tinted placeholder. */
export function CarVisual({
  imageUrl,
  hue,
  alt,
  className,
  iconClassName,
  children,
}: {
  imageUrl: string | null;
  hue: number;
  alt: string;
  className?: string;
  iconClassName?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn("relative grid place-items-center overflow-hidden", className)}
      style={
        imageUrl
          ? undefined
          : {
              background: `radial-gradient(ellipse at 50% 120%, oklch(0.62 0.12 ${hue} / 0.55), transparent 70%), linear-gradient(160deg, oklch(0.94 0.02 ${hue}), oklch(0.82 0.05 ${hue}))`,
            }
      }
    >
      {imageUrl ? (
        <img src={imageUrl} alt={alt} className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
      ) : (
        <CarFrontIcon className={cn("text-foreground/25 dark:text-background/40", iconClassName)} strokeWidth={1.25} />
      )}
      {children}
    </div>
  );
}

/** Brand logo, or the brand's first letter when no logo is uploaded. */
export function BrandLogo({ name, logo, className }: { name: string; logo: string | null; className?: string }) {
  return (
    <span className={cn("grid size-6 shrink-0 place-items-center overflow-hidden rounded-md border bg-white", className)}>
      {logo ? (
        <img src={logo} alt={`${name} logo`} className="size-full object-contain p-0.5" />
      ) : (
        <span className="font-heading text-[0.65rem] font-bold text-neutral-700">{name[0]}</span>
      )}
    </span>
  );
}
