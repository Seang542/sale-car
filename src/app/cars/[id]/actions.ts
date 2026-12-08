"use server";

import { z } from "zod";
import { db, inquiries } from "@/db";
import { getCarById } from "@/db/queries";
import { getSession } from "@/lib/auth";

const bookingSchema = z.object({
  carId: z.uuid(),
  type: z.enum(["test_drive", "general"]),
  name: z.string().trim().min(2, "Please enter your name").max(100),
  phone: z.string().trim().min(6, "Please enter a valid phone number").max(30),
  email: z.union([z.literal(""), z.email("Invalid email")]).optional(),
  message: z.string().trim().max(2000).optional(),
});

export type BookingState = {
  ok: boolean;
  message?: string;
  errors?: Partial<Record<"name" | "phone" | "email" | "message", string[]>>;
};

export async function createBooking(_prev: BookingState, formData: FormData): Promise<BookingState> {
  const parsed = bookingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { ok: false, errors: z.flattenError(parsed.error).fieldErrors };
  }

  const car = await getCarById(parsed.data.carId);
  if (!car || car.status !== "available") return { ok: false, message: "This car is no longer available for booking." };

  const session = await getSession();
  const { email, ...rest } = parsed.data;
  await db.insert(inquiries).values({ ...rest, email: email || null, userId: session?.user.id ?? null });

  return { ok: true, message: "Thanks! Our team will call you within one business day." };
}
