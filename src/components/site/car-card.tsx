import { CarFrontIcon, FuelIcon, GaugeIcon, HeartIcon, MapPinIcon, SettingsIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { type Car, formatKm, formatPrice } from "@/lib/cars";

export function CarCard({ car }: { car: Car }) {
  return (
    <Card className="group gap-0 overflow-hidden py-0 transition-shadow hover:shadow-xl hover:shadow-foreground/5">
      {/* Placeholder visual — swap for <Image> once you have photos */}
      <div
        className="relative grid aspect-[16/10] place-items-center overflow-hidden"
        style={{
          background: `radial-gradient(ellipse at 50% 120%, oklch(0.62 0.12 ${car.hue} / 0.55), transparent 70%), linear-gradient(160deg, oklch(0.94 0.02 ${car.hue}), oklch(0.82 0.05 ${car.hue}))`,
        }}
      >
        <CarFrontIcon
          className="size-20 text-foreground/25 transition-transform duration-500 group-hover:scale-110 dark:text-background/40"
          strokeWidth={1.25}
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between">
          <Badge variant={car.condition === "New" ? "default" : "secondary"}>{car.condition}</Badge>
          <Button
            variant="secondary"
            size="icon-sm"
            aria-label={`Save ${car.make} ${car.model}`}
            className="rounded-full bg-background/80 text-foreground backdrop-blur hover:bg-background"
          >
            <HeartIcon />
          </Button>
        </div>
      </div>

      <CardContent className="space-y-4 p-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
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
        <Button variant="outline">View details</Button>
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
