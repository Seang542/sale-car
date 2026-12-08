import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SearchXIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CarCard } from "@/components/site/car-card";
import { HeroSearch } from "@/components/site/hero-search";
import { SiteHeader } from "@/components/site/site-header";
import { getBrands, getCars } from "@/db/queries";
import { searchSchema } from "@/lib/filters";
import { parsePagination } from "@/lib/pagination";
import { PaginationBar } from "@/components/site/pagination-bar";

export const metadata: Metadata = { title: "Browse cars — SaleCar" };

export default function CarsPage({ searchParams }: PageProps<"/cars">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">Inventory</p>
        <h1 className="mt-2 text-4xl font-black">Browse cars</h1>

        {/* searchParams is request-time data, so the results stream in behind Suspense */}
        <Suspense fallback={<ResultsSkeleton />}>
          <Results searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function Results({ searchParams }: { searchParams: PageProps<"/cars">["searchParams"] }) {
  const raw = await searchParams;
  const filters = searchSchema.parse(
    Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])),
  );
  const paging = parsePagination(raw);
  const [{ data: cars, pagination }, brandList] = await Promise.all([getCars(filters, paging), getBrands()]);

  return (
    <>
      <div className="mt-6 max-w-4xl">
        <HeroSearch key={JSON.stringify(filters)} makes={brandList.map((b) => b.name)} defaults={filters} />
      </div>

      <p className="mt-10 text-sm text-muted-foreground">
        <span className="font-mono font-semibold text-foreground">{pagination.total}</span> cars found
      </p>

      {cars.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-4 rounded-2xl border border-dashed p-16 text-center">
          <SearchXIcon className="size-10 text-muted-foreground" strokeWidth={1.5} />
          <div>
            <p className="font-heading text-lg font-bold">No cars match these filters</p>
            <p className="text-sm text-muted-foreground">Try a different make, body type or budget.</p>
          </div>
          <Button variant="outline" nativeButton={false} render={<Link href="/cars" />}>
            Clear filters
          </Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}

      <div className="mt-10">
        <PaginationBar
          meta={pagination}
          basePath="/cars"
          query={Object.fromEntries(Object.entries(filters).map(([k, v]) => [k, v === undefined ? undefined : String(v)]))}
        />
      </div>
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div className="mt-6 space-y-10">
      <div className="h-36 max-w-4xl animate-pulse rounded-2xl bg-muted" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-96 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    </div>
  );
}
