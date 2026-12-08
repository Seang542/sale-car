import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { CalendarCheckIcon, HeartIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CarCard } from "@/components/site/car-card";
import { SiteHeader } from "@/components/site/site-header";
import { brands, cars, db, favorites, inquiries } from "@/db";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = { title: "My account — SaleCar" };

export default function AccountPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-muted" />}>
          <Account />
        </Suspense>
      </main>
    </>
  );
}

const statusLabel = { new: "Pending", contacted: "Contacted", closed: "Closed" } as const;
const typeLabel = { test_drive: "Test drive", valuation: "Valuation", general: "Question" } as const;

async function Account() {
  const session = await getSession();
  if (!session) redirect("/sign-in?next=/account");
  const userId = session.user.id;

  const [saved, bookings] = await Promise.all([
    db
      .select({ car: cars, brandLogo: brands.logoPath })
      .from(favorites)
      .innerJoin(cars, eq(favorites.carId, cars.id))
      .leftJoin(brands, eq(brands.name, cars.make))
      .where(eq(favorites.userId, userId))
      .orderBy(desc(favorites.createdAt)),
    db
      .select({ inquiry: inquiries, car: { id: cars.id, make: cars.make, model: cars.model, year: cars.year } })
      .from(inquiries)
      .leftJoin(cars, eq(inquiries.carId, cars.id))
      .where(eq(inquiries.userId, userId))
      .orderBy(desc(inquiries.createdAt)),
  ]);

  return (
    <div className="space-y-14">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-primary">My account</p>
        <h1 className="mt-2 text-4xl font-black">Hi, {session.user.name.split(" ")[0]}</h1>
        <p className="mt-1 text-muted-foreground">{session.user.email}</p>
      </div>

      <section id="saved" className="scroll-mt-24">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <HeartIcon className="size-5 text-primary" /> Saved cars
        </h2>
        {saved.length === 0 ? (
          <Empty text="You haven't saved any cars yet. Tap the heart on a car to save it." />
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map(({ car, brandLogo }) => (
              <CarCard key={car.id} car={{ ...car, brandLogo }} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <CalendarCheckIcon className="size-5 text-primary" /> My bookings
        </h2>
        {bookings.length === 0 ? (
          <Empty text="No test drives or questions yet." />
        ) : (
          <div className="mt-6 grid gap-3">
            {bookings.map(({ inquiry, car }) => (
              <Card key={inquiry.id} className="py-0">
                <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-medium">
                      {typeLabel[inquiry.type]}
                      {car && (
                        <>
                          {" · "}
                          <Link href={`/cars/${car.id}`} className="text-primary hover:underline">
                            {car.year} {car.make} {car.model}
                          </Link>
                        </>
                      )}
                    </p>
                    {inquiry.preferredAt && (
                      <p className="text-sm">
                        Preferred: <span className="font-mono">{inquiry.preferredAt.slice(0, 16).replace("T", " ")}</span>
                      </p>
                    )}
                    {inquiry.message && <p className="text-sm text-muted-foreground">{inquiry.message}</p>}
                    <p className="font-mono text-xs text-muted-foreground">
                      {inquiry.createdAt.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  </div>
                  <Badge variant={inquiry.status === "new" ? "outline" : inquiry.status === "contacted" ? "default" : "secondary"}>
                    {statusLabel[inquiry.status]}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="mt-6 flex flex-col items-center gap-4 rounded-2xl border border-dashed p-10 text-center">
      <p className="text-sm text-muted-foreground">{text}</p>
      <Button variant="outline" nativeButton={false} render={<Link href="/cars" />}>
        Browse cars
      </Button>
    </div>
  );
}
