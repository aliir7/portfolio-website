ALTER TYPE "public"."social_platform" ADD VALUE 'aparat';--> statement-breakpoint
ALTER TYPE "public"."social_platform" ADD VALUE 'youtube';--> statement-breakpoint
ALTER TYPE "public"."social_platform" ADD VALUE 'jobvision';--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "featured_order" integer;--> statement-breakpoint
ALTER TABLE "social_links" ADD COLUMN "visible" boolean DEFAULT true NOT NULL;--> statement-breakpoint
WITH initial AS (
  SELECT id, row_number() OVER (ORDER BY created_at DESC, id) AS position
  FROM projects WHERE status = 'published'
  ORDER BY created_at DESC, id LIMIT 6
)
UPDATE projects SET featured_order = initial.position FROM initial WHERE projects.id = initial.id;
