ALTER TABLE "user" ADD COLUMN "role" text DEFAULT 'user' NOT NULL;--> statement-breakpoint
ALTER TABLE "nations" ADD COLUMN "slug" text NOT NULL;--> statement-breakpoint
ALTER TABLE "politicians" ADD COLUMN "slug" text NOT NULL;--> statement-breakpoint
ALTER TABLE "parties" ADD COLUMN "slug" text NOT NULL;--> statement-breakpoint
ALTER TABLE "presidents" ADD COLUMN "slug" text NOT NULL;--> statement-breakpoint
ALTER TABLE "policies" ADD COLUMN "slug" text NOT NULL;--> statement-breakpoint
ALTER TABLE "policy_categories" ADD COLUMN "slug" text NOT NULL;--> statement-breakpoint
ALTER TABLE "nations" ADD CONSTRAINT "nations_slug_unique" UNIQUE("slug");--> statement-breakpoint
ALTER TABLE "politicians" ADD CONSTRAINT "politicians_slug_unique" UNIQUE("slug");--> statement-breakpoint
ALTER TABLE "parties" ADD CONSTRAINT "parties_slug_unique" UNIQUE("slug");--> statement-breakpoint
ALTER TABLE "presidents" ADD CONSTRAINT "presidents_slug_unique" UNIQUE("slug");--> statement-breakpoint
ALTER TABLE "policies" ADD CONSTRAINT "policies_slug_unique" UNIQUE("slug");--> statement-breakpoint
ALTER TABLE "policy_categories" ADD CONSTRAINT "policy_categories_slug_unique" UNIQUE("slug");
