export type { Car, BodyType } from "@/db/schema";

export const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export const formatKm = (n: number) => (n === 0 ? "0 km" : `${new Intl.NumberFormat("en-US").format(n)} km`);
