-- Replace the boolean "sold" flag with a status enum, keeping existing data.
CREATE TYPE "public"."car_status" AS ENUM('draft', 'available', 'reserved', 'sold');--> statement-breakpoint
ALTER TABLE "cars" ADD COLUMN "status" "car_status" DEFAULT 'available' NOT NULL;--> statement-breakpoint
UPDATE "cars" SET "status" = 'sold' WHERE "sold" = true;--> statement-breakpoint
ALTER TABLE "cars" DROP COLUMN "sold";--> statement-breakpoint
CREATE INDEX "cars_status_idx" ON "cars" USING btree ("status");
