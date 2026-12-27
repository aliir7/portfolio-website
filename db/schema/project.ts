import { index, integer, pgEnum, pgTable, text } from "drizzle-orm/pg-core";
import { localized, primaryId, timestamps } from "./_shared";
import { projectCategory, publishStatus } from "./enums";

import { projectLinkTypes } from "./values";

export const projectLinkType = pgEnum("project_link_type", projectLinkTypes);

export const projects = pgTable(
  "projects",
  {
    id: primaryId(),
    slug: text("slug").notNull().unique(),
    title: localized("title").notNull(),
    description: localized("description").notNull(),
    // Optional long-form Markdown shown on the project page (empty string = none).
    content: localized("content").notNull().default({ fa: "", en: "" }),
    category: projectCategory("category").notNull(),
    techStack: text("tech_stack").array().notNull().default([]),
    image: text("image"),
    repoUrl: text("repo_url"),
    liveUrl: text("live_url"),
    linkType: projectLinkType("link_type").notNull().default("project"),
    featuredOrder: integer("featured_order"),
    status: publishStatus("status").notNull().default("draft"),
    ...timestamps(),
  },
  (table) => [
    index("projects_category_idx").on(table.category),
    index("projects_status_created_idx").on(table.status, table.createdAt),
  ],
);
