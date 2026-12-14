CREATE TYPE "public"."project_link_type" AS ENUM('none', 'project', 'demo');--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "link_type" "project_link_type" DEFAULT 'project' NOT NULL;