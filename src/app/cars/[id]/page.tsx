import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, CalendarIcon, CarFrontIcon, FuelIcon, GaugeIcon, MapPinIcon, SettingsIcon, ShieldCheckIcon } from "lucide-react";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SiteHeader } from "@/components/site/site-header";
import { getCarById } from "@/db/queries";
import { formatKm, formatPrice } from "@/lib/cars";
import { BrandLogo, CarVisual } from "@/components/site/car-visual";
import { StatusBadge } from "@/components/site/status-badge";
import { BookingForm } from "./booking-form";

export default function CarPage({ params }: PageProps<"/cars/[id]">) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <Link href="/cars" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon className="size-4" /> Back to all cars
        </Link>
        <Suspense fallback={<div className="mt-6 h-[32rem] animate-pulse rounded-2xl bg-muted" />}>
          <CarDetail params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function CarDetail({ params }: { params: PageProps<"/cars/[id]">["params"] }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const car = await getCarById(id);
  if (!car || car.status === "draft") notFound();

  const monthly = Math.round((car.price * 0.8 * (1 + 0.06 * 5)) / 60); // 20% down, ~6% flat, 5 years

  const specs = [
    { icon: CalendarIcon, label: "Year", value: String(car.year) },
    { icon: GaugeIcon, label: "Mileage", value: formatKm(car.mileageKm) },
    { icon: FuelIcon, label: "Fuel", value: car.fuel },
    { icon: SettingsIcon, label: "Gearbox", value: car.transmission },
    { icon: CarFrontIcon, label: "Body", value: car.body },
    { icon: MapPinIcon, label: "Location", value: car.location },
  ];

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-8">
        <CarVisual
          imageUrl={car.imageUrl}
          hue={car.hue}
          alt={`${car.year} ${car.make} ${car.model}`}
          className="aspect-[16/9] rounded-2xl"
          iconClassName="size-40"
        >
          <Badge className="absolute top-4 left-4" variant={car.condition === "New" ? "default" : "secondary"}>
            {car.condition}
          </Badge>
          <StatusBadge status={car.status} className="absolute top-4 right-4" />
        </CarVisual>

        <div>
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
            <BrandLogo name={car.make} logo={car.brandLogo} className="size-8" />
            {car.year} · {car.make}
          </p>
          <h1 className="mt-1 text-4xl font-black sm:text-5xl">{car.model}</h1>
        </div>

        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {specs.map((s) => (
            <div key={s.label} className="rounded-xl border bg-card p-4">
              <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <s.icon className="size-3.5" /> {s.label}
              </dt>
              <dd className="mt-1 font-medium">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div>
          <h2 className="text-xl font-bold">About this car</h2>
          <p className="mt-2 text-muted-foreground">
            {car.description ??
              `This ${car.year} ${car.make} ${car.model} has passed our 150-point inspection and comes with a 12-month powertrain warranty. Book a test drive at our ${car.location} showroom.`}
          </p>
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <Card>
          <CardHeader>
            <p className="font-mono text-3xl font-semibold tracking-tight">{formatPrice(car.price)}</p>
            <p className="text-sm text-muted-foreground">
              or about <span className="font-mono text-foreground">{formatPrice(monthly)}</span>/month*
            </p>
          </CardHeader>
          <Separator />
          <CardContent className="pt-4">
            <CardTitle className="mb-4 font-heading">Interested in this car?</CardTitle>
            {car.status === "available" ? (
              <BookingForm carId={car.id} />
            ) : (
              <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                {car.status === "reserved"
                  ? "This car is reserved by another customer. Browse similar cars or call us to join the waiting list."
                  : "This car has been sold."}
              </p>
            )}
          </CardContent>
        </Card>
        <p className="flex items-start gap-2 px-1 text-xs text-muted-foreground">
          <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-success" />
          *Estimate with 20% down over 5 years. Final terms depend on the finance partner.
        </p>
      </aside>
    </div>
  );
}
