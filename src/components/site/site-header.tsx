import Link from "next/link";
import { CarFrontIcon, HeartIcon, MenuIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/site/user-menu";

const nav = [
  { href: "/cars", label: "Buy a car" },
  { href: "/#sell", label: "Sell your car" },
  { href: "/#finance", label: "Finance" },
  { href: "/#contact", label: "Contact" },
];

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <CarFrontIcon className="size-4.5" />
      </span>
      <span className="font-heading text-lg font-extrabold tracking-tight [font-stretch:125%]">
        SALE<span className="text-primary">CAR</span>
      </span>
    </Link>
  );
}

/** `wide` stretches the header to the admin width (1920px) instead of the storefront width (1280px). */
export function SiteHeader({ wide = false }: { wide?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
      <div className={`mx-auto flex h-16 items-center justify-between gap-6 px-4 sm:px-6 ${wide ? "max-w-[1920px]" : "max-w-7xl"}`}>
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button variant="ghost" size="icon" aria-label="Saved cars" nativeButton={false} render={<Link href="/account#saved" />}>
            <HeartIcon />
          </Button>
          <UserMenu />

          <Sheet>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />}>
              <MenuIcon />
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4">
                {nav.map((item) => (
                  <Link key={item.href} href={item.href} className="rounded-md px-3 py-2.5 font-medium hover:bg-muted">
                    {item.label}
                  </Link>
                ))}
                <Button className="mt-4" nativeButton={false} render={<Link href="/account" />}>
                  My account
                </Button>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
