import Link from "next/link";
import { count, desc, eq } from "drizzle-orm";
import { ArrowRightIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cars, db, inquiries, user } from "@/db";
import { requireAdmin } from "@/lib/auth";

export default async function AdminDashboard() {
  await requireAdmin();

  const [byStatus, [newInquiries], [members], recent] = await Promise.all([
    db.select({ status: cars.status, n: count() }).from(cars).groupBy(cars.status),
    db.select({ n: count() }).from(inquiries).where(eq(inquiries.status, "new")),
    db.select({ n: count() }).from(user),
    db
      .select({ inquiry: inquiries, car: { make: cars.make, model: cars.model } })
      .from(inquiries)
      .leftJoin(cars, eq(inquiries.carId, cars.id))
      .orderBy(desc(inquiries.createdAt))
      .limit(5),
  ]);

  const n = (s: string) => byStatus.find((r) => r.status === s)?.n ?? 0;
  const stats = [
    { label: "Available", value: n("available") },
    { label: "Reserved", value: n("reserved") },
    { label: "Sold", value: n("sold") },
    { label: "Drafts", value: n("draft") },
    { label: "New inquiries", value: newInquiries.n, highlight: newInquiries.n > 0 },
    { label: "Users", value: members.n },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-black">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => (
          <Card key={s.label} className={s.highlight ? "border-primary/50 bg-accent" : undefined}>
            <CardContent>
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className="font-heading text-3xl font-extrabold">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-heading text-lg">Latest inquiries</CardTitle>
          <Button variant="link" nativeButton={false} render={<Link href="/admin/inquiries" />}>
            View all <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3">
          {recent.length === 0 && <p className="text-sm text-muted-foreground">No inquiries yet.</p>}
          {recent.map(({ inquiry, car }) => (
            <div key={inquiry.id} className="flex items-center justify-between gap-3 border-b pb-3 last:border-0 last:pb-0">
              <div>
                <p className="font-medium">
                  {inquiry.name} <span className="font-mono text-sm text-muted-foreground">{inquiry.phone}</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  {inquiry.type.replace("_", " ")}
                  {car && ` · ${car.make} ${car.model}`}
                </p>
              </div>
              <Badge variant={inquiry.status === "new" ? "default" : "secondary"}>{inquiry.status}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
