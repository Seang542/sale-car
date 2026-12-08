"use client";

import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { HeartIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type FavoritesContextValue = { ids: Set<string>; toggle: (carId: string) => Promise<void>; signedIn: boolean };

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const userId = session?.user.id;
  // Saved ids are tagged with the user they belong to, so signing out/in never shows stale hearts.
  const [store, setStore] = useState<{ owner: string | null; ids: Set<string> }>({ owner: null, ids: new Set() });
  const ids = useMemo(() => (store.owner === userId ? store.ids : new Set<string>()), [store, userId]);
  const setIds = useCallback(
    (update: (prev: Set<string>) => Set<string>) => setStore((s) => ({ owner: s.owner, ids: update(s.ids) })),
    [],
  );

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    fetch("/api/favorites")
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((res: { data: string[] }) => !cancelled && setStore({ owner: userId, ids: new Set(res.data) }));
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const toggle = useCallback(
    async (carId: string) => {
      const saved = ids.has(carId);
      // optimistic update
      setIds((prev) => {
        const next = new Set(prev);
        if (saved) next.delete(carId);
        else next.add(carId);
        return next;
      });
      const res = await fetch("/api/favorites", {
        method: saved ? "DELETE" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ carId }),
      });
      if (!res.ok) {
        setIds((prev) => {
          const next = new Set(prev);
          if (saved) next.add(carId);
          else next.delete(carId);
          return next;
        });
        toast.error("Couldn't update saved cars. Please try again.");
      } else {
        toast.success(saved ? "Removed from saved cars" : "Saved to your account");
      }
    },
    [ids, setIds],
  );

  return <FavoritesContext value={{ ids, toggle, signedIn: !!userId }}>{children}</FavoritesContext>;
}

export function FavoriteButton({ carId, label, className }: { carId: string; label: string; className?: string }) {
  const ctx = use(FavoritesContext);
  const router = useRouter();
  const pathname = usePathname();
  const saved = ctx?.ids.has(carId) ?? false;

  return (
    <Button
      variant="secondary"
      size="icon-sm"
      aria-label={saved ? `Remove ${label} from saved` : `Save ${label}`}
      aria-pressed={saved}
      className={cn("rounded-full bg-background/80 text-foreground backdrop-blur hover:bg-background", className)}
      onClick={(e) => {
        e.preventDefault();
        if (!ctx?.signedIn) {
          router.push(`/sign-in?next=${encodeURIComponent(pathname)}`);
          return;
        }
        void ctx.toggle(carId);
      }}
    >
      <HeartIcon className={cn(saved && "fill-primary text-primary")} />
    </Button>
  );
}
