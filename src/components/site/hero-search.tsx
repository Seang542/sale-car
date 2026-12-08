"use client";

import { SearchIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const makes = [
  { label: "Any make", value: null },
  { label: "Toyota", value: "toyota" },
  { label: "Honda", value: "honda" },
  { label: "Mazda", value: "mazda" },
  { label: "Ford", value: "ford" },
  { label: "BYD", value: "byd" },
];

const bodies = [
  { label: "Any body type", value: null },
  { label: "SUV", value: "suv" },
  { label: "Pickup", value: "pickup" },
  { label: "Sedan", value: "sedan" },
  { label: "Hatchback", value: "hatchback" },
  { label: "EV", value: "ev" },
];

const budgets = [
  { label: "Any price", value: null },
  { label: "Under $20,000", value: "20000" },
  { label: "Under $30,000", value: "30000" },
  { label: "Under $45,000", value: "45000" },
];

export function HeroSearch() {
  return (
    <div className="rounded-2xl border bg-card p-4 shadow-2xl shadow-foreground/10 sm:p-5">
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All cars</TabsTrigger>
          <TabsTrigger value="new">New</TabsTrigger>
          <TabsTrigger value="used">Used</TabsTrigger>
        </TabsList>
      </Tabs>

      <form
        className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          toast.success("Searching inventory…");
        }}
      >
        <Field label="Make" items={makes} />
        <Field label="Body type" items={bodies} />
        <Field label="Budget" items={budgets} />
        <Button type="submit" size="lg" className="h-10 px-5">
          <SearchIcon data-icon="inline-start" /> Search
        </Button>
      </form>
    </div>
  );
}

function Field({ label, items }: { label: string; items: { label: string; value: string | null }[] }) {
  return (
    <div className="grid gap-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Select items={items}>
        <SelectTrigger className="h-10 w-full">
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
