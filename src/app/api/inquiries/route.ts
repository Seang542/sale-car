import { z } from "zod";
import { db, inquiries, inquiryTypeEnum } from "@/db";

const inquirySchema = z.object({
  carId: z.uuid().optional(),
  type: z.enum(inquiryTypeEnum.enumValues).default("general"),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(6).max(30),
  email: z.email().max(200).optional(),
  message: z.string().trim().max(2000).optional(),
});

// POST /api/inquiries — test-drive bookings, valuation requests, general contact
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Invalid inquiry", issues: z.flattenError(parsed.error).fieldErrors }, { status: 400 });
  }

  try {
    const [created] = await db
      .insert(inquiries)
      .values(parsed.data)
      .returning({ id: inquiries.id, createdAt: inquiries.createdAt });
    return Response.json({ data: created }, { status: 201 });
  } catch (err) {
    // Unknown carId violates the foreign key
    if ((err as { cause?: { code?: string } }).cause?.code === "23503") {
      return Response.json({ error: "Car not found" }, { status: 404 });
    }
    throw err;
  }
}
