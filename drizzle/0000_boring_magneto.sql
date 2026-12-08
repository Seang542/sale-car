CREATE TYPE "public"."body_type" AS ENUM('Sedan', 'SUV', 'Pickup', 'Hatchback', 'EV');--> statement-breakpoint
CREATE TYPE "public"."condition" AS ENUM('New', 'Used');--> statement-breakpoint
CREATE TYPE "public"."fuel" AS ENUM('Petrol', 'Diesel', 'Hybrid', 'Electric');--> statement-breakpoint
CREATE TYPE "public"."inquiry_status" AS ENUM('new', 'contacted', 'closed');--> statement-breakpoint
CREATE TYPE "public"."inquiry_type" AS ENUM('test_drive', 'valuation', 'general');--> statement-breakpoint
CREATE TYPE "public"."transmission" AS ENUM('Auto', 'Manual');--> statement-breakpoint
CREATE TABLE "cars" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"make" text NOT NULL,
	"model" text NOT NULL,
	"year" integer NOT NULL,
	"price" integer NOT NULL,
	"mileage_km" integer DEFAULT 0 NOT NULL,
	"fuel" "fuel" NOT NULL,
	"transmission" "transmission" NOT NULL,
	"body" "body_type" NOT NULL,
	"condition" "condition" NOT NULL,
	"location" text NOT NULL,
	"description" text,
	"image_url" text,
	"hue" integer DEFAULT 30 NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	"sold" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"car_id" uuid,
	"type" "inquiry_type" DEFAULT 'general' NOT NULL,
	"status" "inquiry_status" DEFAULT 'new' NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "inquiries" ADD CONSTRAINT "inquiries_car_id_cars_id_fk" FOREIGN KEY ("car_id") REFERENCES "public"."cars"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cars_make_idx" ON "cars" USING btree ("make");--> statement-breakpoint
CREATE INDEX "cars_body_idx" ON "cars" USING btree ("body");--> statement-breakpoint
CREATE INDEX "cars_price_idx" ON "cars" USING btree ("price");