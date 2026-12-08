import { Logo } from "@/components/site/site-header";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="relative grid flex-1 place-items-center overflow-hidden px-4 py-16">
      <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="absolute -top-40 right-0 size-[30rem] rounded-full bg-primary/15 blur-3xl" />
      <div className="relative w-full max-w-sm space-y-6">
        <div className="flex justify-center">
          <Logo />
        </div>
        {children}
      </div>
    </main>
  );
}
