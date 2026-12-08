import Link from "next/link";
import { FuelIcon, GaugeIcon, MapPinIcon, SettingsIcon } from "lucide-react";
import { BrandLogo, CarVisual } from "@/components/site/car-visual";
import { FavoriteButton } from "@/components/site/favorites";
import { StatusBadge } from "@/components/site/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { type Car, formatKm, formatPrice } from "@/lib/cars";

export function CarCard({ car }: { car: Car & { brandLogo?: string | null } }) {
  return (
    <Card className="group gap-0 overflow-hidden py-0 transition-shadow hover:shadow-xl hover:shadow-foreground/5">
      <CarVisual
        imageUrl={car.imageUrl}
        hue={car.hue}
        alt={`${car.year} ${car.make} ${car.model}`}
        className="aspect-[16/10]"
        iconClassName="size-20 transition-transform duration-500 group-hover:scale-110"
      >
        <div className="absolute inset-x-3 top-3 flex items-start justify-between">
          <div className="flex gap-1">
            <Badge variant={car.condition === "New" ? "default" : "secondary"}>{car.condition}</Badge>
            <StatusBadge status={car.status} />
          </div>
          <FavoriteButton carId={car.id} label={`${car.make} ${car.model}`} />
        </div>
      </CarVisual>

      <CardContent className="space-y-4 p-5">
        <div>
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
            <BrandLogo name={car.make} logo={car.brandLogo ?? null} />
            {car.year} · {car.make}
          </p>
          <h3 className="mt-1 text-lg font-bold leading-tight">{car.model}</h3>
        </div>

        <dl className="grid grid-cols-3 gap-2 text-xs">
          <Spec icon={<GaugeIcon />} label="Mileage" value={formatKm(car.mileageKm)} />
          <Spec icon={<FuelIcon />} label="Fuel" value={car.fuel} />
          <Spec icon={<SettingsIcon />} label="Gearbox" value={car.transmission} />
        </dl>
      </CardContent>

      <CardFooter className="flex items-center justify-between border-t p-5">
        <div>
          <p className="font-mono text-xl font-semibold tracking-tight">{formatPrice(car.price)}</p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPinIcon className="size-3" /> {car.location}
          </p>
        </div>
        <Button variant="outline" nativeButton={false} render={<Link href={`/cars/${car.id}`} />}>
          View details
        </Button>
      </CardFooter>
    </Card>
  );
}

function Spec({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-md bg-muted px-2 py-1.5 [&_svg]:size-3.5 [&_svg]:text-muted-foreground">
      <dt className="flex items-center gap-1 text-muted-foreground">
        {icon}
        <span className="sr-only">{label}</span>
      </dt>
      <dd className="mt-0.5 truncate font-medium">{value}</dd>
    </div>
  );
}
