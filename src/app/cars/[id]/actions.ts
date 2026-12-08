"use server";

import { z } from "zod";
import { db, inquiries } from "@/db";
import { getCarById } from "@/db/queries";
import { updateTag } from "next/cache";
import { getSession } from "@/lib/auth";

const bookingSchema = z.object({
  carId: z.uuid(),
  type: z.enum(["test_drive", "general"]),
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z.string().trim().min(6, "Please enter a valid phone number").max(30),
  email: z.union([z.literal(""), z.email("Invalid email")]).optional(),
  message: z.string().trim().max(2000).optional(),
  // From DateInput: "yyyy-MM-ddTHH:mm:ss", local showroom time. Optional; empty string = not given.
  preferredAt: z
    .union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/, "Pick a date and time")])
    .optional()
    .refine((v) => !v || v.slice(0, 10) >= todayInVientiane(), "Pick a date from today on"),
});

/** Today's date (yyyy-MM-dd) in the showroom's time zone. */
function todayInVientiane() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Vientiane" }).format(new Date());
}

export type BookingState = {
  ok: boolean;
  message?: string;
  errors?: Partial<Record<"name" | "phone" | "email" | "message" | "preferredAt", string[]>>;
};

export async function createBooking(_prev: BookingState, formData: FormData): Promise<BookingState> {
  const parsed = bookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };
  }

  const car = await getCarById(parsed.data.carId);
  if (!car || car.status !== "available") return { ok: false, message: "This car is no longer available for booking." };

  const session = await getSession();
  const { email, preferredAt, ...rest } = parsed.data;
  await db.insert(inquiries).values({
    ...rest,
    email: email || null,
    preferredAt: rest.type === "test_drive" && preferredAt ? preferredAt.replace("T", " ").slice(0, 19) : null,
    userId: session?.user.id ?? null,
  });
  updateTag("inquiries");

  return { ok: true, message: "Thanks! Our team will call you within one business day." };
}
