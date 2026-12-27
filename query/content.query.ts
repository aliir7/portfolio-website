import "server-only";

import { asc, desc, eq } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db";
import { profile, projects, resumeItems, services, skills, socialLinks } from "@/db/schema";
import { cached } from "@/lib/cache";
import { localize } from "@/lib/localize";
import { logger } from "@/lib/utils/logger";
import { withQuery } from "@/lib/utils/with-query";
import type { Locale, PublicContent } from "@/types";

// Base reads return raw rows (`{ fa, en }` fields intact). The admin panel edits
// them as-is; `getPublicContent` is the only place that resolves a locale.

export function getProfileQuery() {
  return withQuery(async () => {
    const [row] = await db.select().from(profile).where(eq(profile.id, 1)).limit(1);
    return row ?? null;
  }, "content.profile");
}

export function getSkillsQuery() {
  return withQuery(() => db.select().from(skills).orderBy(asc(skills.sortOrder)), "content.skills");
}

export function getServicesQuery() {
  return withQuery(
    () => db.select().from(services).orderBy(asc(services.sortOrder)),
    "content.services",
  );
}

export function getResumeItemsQuery() {
  return withQuery(
    () => db.select().from(resumeItems).orderBy(asc(resumeItems.sortOrder)),
    "content.resume",
  );
}

export function getSocialLinksQuery() {
  return withQuery(
    () => db.select().from(socialLinks).orderBy(asc(socialLinks.sortOrder)),
    "content.socialLinks",
  );
}

export function getProjectsQuery({ publishedOnly = false } = {}) {
  return withQuery(
    () =>
      db
        .select()
        .from(projects)
        .where(publishedOnly ? eq(projects.status, "published") : undefined)
        .orderBy(desc(projects.createdAt)),
    "content.projects",
  );
}

// One cross-request cache entry (tag "content") holds every row the public site needs, so a page render
// costs a single cache read instead of six queries. `cache` below only de-duplicates within a request.
const getCachedContentRows = cached("public-content-v2", ["content"], async () => {
  const [profileRow, skillRows, serviceRows, projectRows, resumeRows, socialRows] = await Promise.all([
    getProfileQuery(),
    getSkillsQuery(),
    getServicesQuery(),
    getProjectsQuery({ publishedOnly: true }),
    getResumeItemsQuery(),
    getSocialLinksQuery(),
  ]);
  return { profileRow, skillRows, serviceRows, projectRows, resumeRows, socialRows };
});

// Only `next build` may fall back to placeholder content (database not migrated/seeded yet, or unreachable),
// so a first deployment can still complete. At runtime a failure is an error: ISR then keeps serving the last
// good page, and the first render of a new page fails loudly instead of showing an empty site.
const isBuildPhase = () => process.env.NEXT_PHASE === "phase-production-build";

const emptyContent = (): PublicContent => ({
  profile: {
    id: 1,
    name: "",
    role: "",
    bio: "",
    location: "",
    email: "",
    phone: "",
    avatarUrl: null,
    resumeUrl: null,
    experienceYears: 0,
    completedProjects: 0,
    updatedAt: new Date(),
  },
  skills: [],
  services: [],
  projects: [],
  resume: [],
  socialLinks: [],
});

// `cache` makes the layout (provider) and the page (structured data) share one resolution per request.
export const getPublicContent = cache(async (locale: Locale): Promise<PublicContent> => {
  let rows: Awaited<ReturnType<typeof getCachedContentRows>>;
  try {
    rows = await getCachedContentRows();
  } catch (error) {
    if (!isBuildPhase()) throw error;
    logger.warn({ err: error }, "Build: could not read the database, using empty content. Run migrations and the seed, then redeploy.");
    return emptyContent();
  }

  const { profileRow, skillRows, serviceRows, projectRows, resumeRows, socialRows } = rows;

  if (!profileRow) {
    if (isBuildPhase()) return emptyContent();
    throw new Error("The profile table is empty. Run `pnpm db:seed` first.");
  }

  const localizeAll = <T extends object>(rows: T[]) => rows.map((row) => localize(row, locale));

  return {
    profile: localize(profileRow, locale),
    skills: localizeAll(skillRows),
    services: localizeAll(serviceRows),
    projects: localizeAll(projectRows),
    resume: localizeAll(resumeRows),
    socialLinks: localizeAll(socialRows.filter((link) => link.visible)),
  };
});

/** A published project by slug, resolved to one locale; reuses the request-cached public content. */
export async function getPublicProject(locale: Locale, slug: string) {
  const { projects } = await getPublicContent(locale);
  return projects.find((project) => project.slug === slug) ?? null;
}
