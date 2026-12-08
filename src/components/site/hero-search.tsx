"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatPrice } from "@/lib/cars";
import { BODY_TYPES, BUDGETS, type SearchFilters, toQueryString } from "@/lib/filters";

type Option = { label: string; value: string | null };

const bodies: Option[] = [{ label: "Any body type", value: null }, ...BODY_TYPES.map((b) => ({ label: b, value: b }))];
const budgets: Option[] = [
  { label: "Any price", value: null },
  ...BUDGETS.map((b) => ({ label: `Under ${formatPrice(b)}`, value: String(b) })),
];

export function HeroSearch({ makes: makeNames, defaults = {} }: { makes: string[]; defaults?: SearchFilters }) {
  const makes: Option[] = [{ label: "Any make", value: null }, ...makeNames.map((m) => ({ label: m, value: m }))];
  const router = useRouter();
  const [condition, setCondition] = useState<string>(defaults.condition ?? "all");
  const [make, setMake] = useState<string | null>(defaults.make ?? null);
  const [body, setBody] = useState<string | null>(defaults.body ?? null);
  const [maxPrice, setMaxPrice] = useState<string | null>(defaults.maxPrice ? String(defaults.maxPrice) : null);

  return (
    <div className="rounded-2xl border bg-card p-4 shadow-2xl shadow-foreground/10 sm:p-5">
      <Tabs value={condition} onValueChange={(v) => setCondition(String(v))}>
        <TabsList>
          <TabsTrigger value="all">All cars</TabsTrigger>
          <TabsTrigger value="New">New</TabsTrigger>
          <TabsTrigger value="Used">Used</TabsTrigger>
        </TabsList>
      </Tabs>

      <form
        className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          const qs = toQueryString({
            make: make ?? undefined,
            body: (body ?? undefined) as SearchFilters["body"],
            condition: condition === "all" ? undefined : (condition as SearchFilters["condition"]),
            maxPrice: maxPrice ? Number(maxPrice) : undefined,
          });
          router.push(`/cars${qs}`);
        }}
      >
        <Field label="Make" items={makes} value={make} onChange={setMake} />
        <Field label="Body type" items={bodies} value={body} onChange={setBody} />
        <Field label="Budget" items={budgets} value={maxPrice} onChange={setMaxPrice} />
        <Button type="submit" size="lg" className="h-10 px-5">
          <SearchIcon data-icon="inline-start" /> Search
        </Button>
      </form>
    </div>
  );
}

function Field({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: Option[];
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  return (
    <div className="grid gap-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Select items={items} value={value} onValueChange={(v) => onChange(v as string | null)}>
        <SelectTrigger className="w-full data-[size=default]:h-10" aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.label} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
