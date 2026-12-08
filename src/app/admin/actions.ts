"use server";

import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { bodyTypeEnum, brands, carStatusEnum, cars, conditionEnum, db, fuelEnum, inquiries, inquiryStatusEnum, transmissionEnum } from "@/db";
import { BRANDS_TAG, CARS_TAG } from "@/db/queries";
import { removeUpload, UPLOAD_PATH_RE } from "@/lib/uploads";
import { auth, requireAdmin } from "@/lib/auth";

// ---------- Cars ----------

const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());
const optionalText = z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? undefined : v), z.string().trim().max(2000).optional());

const carSchema = z.object({
  make: z.string().trim().min(1, "Required").max(50),
  model: z.string().trim().min(1, "Required").max(80),
  year: z.coerce.number().int().min(1980, "Year looks wrong").max(new Date().getFullYear() + 1, "Year looks wrong"),
  price: z.coerce.number().int().positive("Price must be greater than 0"),
  mileageKm: z.coerce.number().int().min(0),
  fuel: z.enum(fuelEnum.enumValues),
  transmission: z.enum(transmissionEnum.enumValues),
  body: z.enum(bodyTypeEnum.enumValues),
  condition: z.enum(conditionEnum.enumValues),
  location: z.string().trim().min(1, "Required").max(80),
  description: optionalText,
  imageUrl: z.preprocess((v) => (v === "" ? undefined : v), z.string().regex(UPLOAD_PATH_RE, "Invalid image").optional()),
  hue: z.coerce.number().int().min(0).max(360).optional(),
  featured: checkbox,
  status: z.enum(carStatusEnum.enumValues),
});

export type CarFormState = { ok: boolean; message?: string; errors?: Partial<Record<keyof z.infer<typeof carSchema>, string[]>> };

export async function saveCar(_prev: CarFormState, formData: FormData): Promise<CarFormState> {
  await requireAdmin();
  const id = formData.get("id");
  const parsed = carSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: "Please fix the highlighted fields.", errors: z.flattenError(parsed.error).fieldErrors };

  const values = {
    ...parsed.data,
    description: parsed.data.description ?? null,
    imageUrl: parsed.data.imageUrl ?? null,
    hue: parsed.data.hue ?? Math.floor(Math.random() * 360), // placeholder tint for cars without a photo
  };
  if (typeof id === "string" && id) {
    const [old] = await db.select({ imageUrl: cars.imageUrl }).from(cars).where(eq(cars.id, id));
    await db.update(cars).set(values).where(eq(cars.id, id));
    if (old?.imageUrl && old.imageUrl !== values.imageUrl) await removeUpload(old.imageUrl);
  } else {
    await db.insert(cars).values(values);
  }
  updateTag(CARS_TAG);
  redirect("/admin/cars");
}

export async function deleteCar(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const [deleted] = await db.delete(cars).where(eq(cars.id, id)).returning({ imageUrl: cars.imageUrl });
  await removeUpload(deleted?.imageUrl);
  updateTag(CARS_TAG);
}

export async function toggleFeatured(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const featured = formData.get("value") === "true";
  await db.update(cars).set({ featured }).where(eq(cars.id, id));
  updateTag(CARS_TAG);
}

export async function setCarStatus(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const status = z.enum(carStatusEnum.enumValues).parse(formData.get("status"));
  await db.update(cars).set({ status }).where(eq(cars.id, id));
  updateTag(CARS_TAG);
}

// ---------- Brands ----------

const brandSchema = z.object({
  name: z.string().trim().min(1, "Required").max(50),
  logoPath: z.preprocess((v) => (v === "" ? undefined : v), z.string().regex(UPLOAD_PATH_RE, "Invalid logo").optional()),
});

export type BrandFormState = { ok: boolean; message?: string; savedAt?: number };

export async function saveBrand(_prev: BrandFormState, formData: FormData): Promise<BrandFormState> {
  await requireAdmin();
  const id = formData.get("id");
  const parsed = brandSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: z.prettifyError(parsed.error) };
  const values = { name: parsed.data.name, logoPath: parsed.data.logoPath ?? null };

  try {
    if (typeof id === "string" && id) {
      const [old] = await db.select().from(brands).where(eq(brands.id, id));
      await db.update(brands).set(values).where(eq(brands.id, id));
      if (old && old.name !== values.name) {
        // keep cars linked to the renamed brand
        await db.update(cars).set({ make: values.name }).where(eq(cars.make, old.name));
        updateTag(CARS_TAG);
      }
      if (old?.logoPath && old.logoPath !== values.logoPath) await removeUpload(old.logoPath);
    } else {
      await db.insert(brands).values(values);
    }
  } catch (err) {
    if ((err as { cause?: { code?: string } }).cause?.code === "23505") return { ok: false, message: "A brand with this name already exists." };
    throw err;
  }
  updateTag(BRANDS_TAG);
  return { ok: true, message: "Brand saved.", savedAt: Date.now() };
}

export async function deleteBrand(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const [deleted] = await db.delete(brands).where(eq(brands.id, id)).returning({ logoPath: brands.logoPath });
  await removeUpload(deleted?.logoPath);
  updateTag(BRANDS_TAG);
}

// ---------- Inquiries ----------

export async function setInquiryStatus(formData: FormData) {
  await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const status = z.enum(inquiryStatusEnum.enumValues).parse(formData.get("status"));
  await db.update(inquiries).set({ status }).where(eq(inquiries.id, id));
  updateTag("inquiries");
}

// ---------- Users ----------

export async function setUserRole(formData: FormData) {
  const session = await requireAdmin();
  const userId = z.string().min(1).parse(formData.get("userId"));
  const role = z.enum(["admin", "user"]).parse(formData.get("role"));
  if (userId === session.user.id) return; // don't let admins demote themselves by accident
  await auth.api.setRole({ headers: await headers(), body: { userId, role } });
  updateTag("users");
}
