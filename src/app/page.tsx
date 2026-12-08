import { ArrowRightIcon, BadgeCheckIcon, CarFrontIcon, HandCoinsIcon, ShieldCheckIcon, WrenchIcon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CarCard } from "@/components/site/car-card";
import { HeroSearch } from "@/components/site/hero-search";
import { Logo, SiteHeader } from "@/components/site/site-header";
import { getBrands, getFeaturedCars, getInventoryStats } from "@/db/queries";

const perks = [
  { icon: BadgeCheckIcon, title: "Inspected & certified", text: "Every car passes a 150-point check before it reaches the lot." },
  { icon: HandCoinsIcon, title: "Flexible finance", text: "Clear monthly payments with partner banks, approved in a day." },
  { icon: ShieldCheckIcon, title: "Warranty included", text: "12-month powertrain warranty on all certified used cars." },
  { icon: WrenchIcon, title: "Service on site", text: "Book maintenance with our in-house technicians any time." },
];

export default async function Home() {
  const [featured, inventory, brandList] = await Promise.all([getFeaturedCars(6), getInventoryStats(), getBrands()]);

  const stats = [
    { value: String(inventory.total), label: "Cars in stock" },
    { value: "150", label: "Point inspection" },
    { value: "7 days", label: "Return policy" },
  ];

  return (
    <>
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b">
          <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
          <div className="absolute -top-40 right-0 size-[36rem] rounded-full bg-primary/15 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:pt-24">
            <p className="inline-flex items-center gap-2 rounded-full border bg-background/70 px-3 py-1 font-mono text-xs uppercase tracking-widest text-muted-foreground">
              <span className="size-1.5 rounded-full bg-success" /> 24 new arrivals this week
            </p>
            <h1 className="mt-6 max-w-3xl text-5xl font-black leading-[0.95] sm:text-6xl lg:text-7xl">
              Drive home the <span className="text-primary">right car</span>, at the right price.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              Quality new and certified used cars, transparent pricing and finance that fits your budget.
            </p>

            <div className="mt-10 max-w-4xl">
              <HeroSearch makes={brandList.map((b) => b.name)} />
            </div>

            <dl className="mt-12 flex flex-wrap gap-x-12 gap-y-6">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="text-sm text-muted-foreground">{s.label}</dt>
                  <dd className="font-heading text-3xl font-extrabold [font-stretch:115%]">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Browse by body type */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <SectionHeading eyebrow="Browse" title="Shop by body type" />
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {inventory.byBody.map((b) => (
              <Link
                key={b.type}
                href={`/cars?body=${b.type}`}
                className="group flex flex-col gap-6 rounded-xl border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-accent"
              >
                <CarFrontIcon className="size-7 text-muted-foreground transition-colors group-hover:text-primary" strokeWidth={1.5} />
                <div>
                  <p className="font-heading font-bold">{b.type}</p>
                  <p className="font-mono text-xs text-muted-foreground">{b.count} cars</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Inventory */}
        <section id="inventory" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <SectionHeading eyebrow="Inventory" title="Featured cars" />
            <Button variant="link" className="hidden sm:inline-flex" nativeButton={false} render={<Link href="/cars" />}>
              View all <ArrowRightIcon data-icon="inline-end" />
            </Button>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        </section>

        {/* Perks — dark contrast band */}
        <section id="finance" className="bg-secondary text-secondary-foreground">
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1fr_2fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-primary">Why SaleCar</p>
              <h2 className="mt-3 text-4xl font-black leading-tight">Buying a car, minus the guesswork.</h2>
              <Button size="lg" className="mt-8 h-10 px-5">
                Book a test drive <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </div>
            <div className="grid gap-8 sm:grid-cols-2">
              {perks.map((p) => (
                <div key={p.title}>
                  <p.icon className="size-6 text-primary" />
                  <h3 className="mt-4 text-lg font-bold">{p.title}</h3>
                  <p className="mt-1 text-sm opacity-70">{p.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Sell CTA */}
        <section id="sell" className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-primary p-10 text-primary-foreground sm:p-14">
            <div className="bg-grid absolute inset-0 opacity-40" />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-3xl font-black sm:text-4xl">Selling your car?</h2>
                <p className="mt-2 max-w-md opacity-85">Get a free valuation in minutes and a same-day offer.</p>
              </div>
              <Button variant="secondary" size="lg" className="h-11 px-6">
                Get my valuation <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer id="contact" className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
          <Logo />
          <p className="text-sm text-muted-foreground">Vientiane · Luang Prabang · Pakse · Savannakhet</p>
        </div>
        <Separator />
        <p className="mx-auto max-w-7xl px-4 py-6 text-xs text-muted-foreground sm:px-6">
          © 2026 SaleCar. All rights reserved.
        </p>
      </footer>
    </>
  );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div>
      <p className="font-mono text-xs uppercase tracking-widest text-primary">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-black sm:text-4xl">{title}</h2>
    </div>
  );
}
