import { WORKS_SLIDER_COUNT } from "@/lib/constants";
import { projectCategories, projectLinkTypes, publishStatuses } from "@/db/schema/values";
import { z } from "zod";
import {
  localizedText,
  optionalLocalizedText,
  urlOrPath,
} from "./localized.validations";

const optionalUrl = z.url().or(z.literal(""));

export const projectSchema = z.object({
  title: localizedText(160),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9-]+$/),
  description: localizedText(5000),
  content: optionalLocalizedText(20000),
  category: z.enum(projectCategories),
  techStack: z.array(z.string().trim().min(1).max(60)).max(30),
  image: urlOrPath.nullable().optional(),
  repoUrl: optionalUrl,
  liveUrl: z.url({ protocol: /^https?$/ }).trim().or(z.literal("")),
  linkType: z.enum(projectLinkTypes),
  status: z.enum(publishStatuses),
}).refine((data) => data.linkType === "none" || Boolean(data.liveUrl), {
  path: ["liveUrl"],
  message: "errors.validation.projectLinkRequired",
});

export type ProjectInput = z.infer<typeof projectSchema>;

export const featuredProjectsSchema = z.array(z.string().min(1)).max(WORKS_SLIDER_COUNT)
  .refine((ids) => new Set(ids).size === ids.length);
