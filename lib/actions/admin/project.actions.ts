"use server";

import { eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { featuredProjectsSchema, idSchema, projectSchema } from "@/lib/validations";
import { scheduleAssetCleanup } from "@/lib/blob";
import { runAdminAction } from "@/lib/utils/admin-action";
import type { ProjectInput } from "@/types";

// Empty optional URLs from the form are stored as NULL.
const toProjectValues = (data: ProjectInput) => ({
  ...data,
  image: data.image || null,
  repoUrl: data.repoUrl || null,
  liveUrl: data.liveUrl || null,
});

export async function createProjectAction(input: unknown) {
  return runAdminAction({
    name: "projects.create",
    schema: projectSchema,
    input,
    messages: { invalid: "actions.projects.invalidForm", success: "actions.projects.created" },
    run: async (data) => {
      const [project] = await db.insert(projects).values(toProjectValues(data)).returning();
      return project;
    },
  });
}

export async function updateProjectAction(id: string, input: unknown) {
  return runAdminAction({
    name: "projects.update",
    schema: projectSchema,
    input,
    messages: { invalid: "actions.projects.invalidForm", success: "actions.projects.updated" },
    run: async (data, { t }) => {
      const [previous] = await db.select({ image: projects.image }).from(projects).where(eq(projects.id, id));
      const [project] = await db
        .update(projects)
        .set(toProjectValues(data))
        .where(eq(projects.id, id))
        .returning();
      if (!project) throw new Error(t("actions.projects.notFound"));
      scheduleAssetCleanup([previous?.image], [project.image]);
      return project;
    },
  });
}

export async function deleteProjectAction(id: string) {
  return runAdminAction({
    name: "projects.delete",
    schema: idSchema,
    input: id,
    messages: { invalid: "actions.common.invalidForm", success: "actions.projects.deleted" },
    run: async (projectId, { t }) => {
      const deleted = await db
        .delete(projects)
        .where(eq(projects.id, projectId))
        .returning({ id: projects.id, image: projects.image });
      if (!deleted.length) throw new Error(t("actions.projects.notFound"));
      scheduleAssetCleanup(deleted.map((project) => project.image));
    },
  });
}

export async function saveFeaturedProjectsAction(input: unknown) {
  return runAdminAction({
    name: "projects.featured",
    schema: featuredProjectsSchema,
    input,
    messages: { invalid: "actions.common.invalidForm", success: "actions.common.saved" },
    run: async (ids, { t }) => {
      if (ids.length) {
        const rows = await db.select({ status: projects.status }).from(projects).where(inArray(projects.id, ids));
        if (rows.length !== ids.length || rows.some((row) => row.status !== "published")) {
          throw new Error(t("actions.common.invalidForm"));
        }
      }
      const ranking = sql`array_position(array[${sql.join(ids.map((id) => sql`${id}`), sql`, `)}]::text[], ${projects.id})`;
      await db.update(projects).set({ featuredOrder: ranking, updatedAt: sql`${projects.updatedAt}` });
    },
  });
}
