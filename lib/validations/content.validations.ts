import { resumeCategories, socialPlatforms } from "@/db/schema/values";
import { z } from "zod";
import { localizedText } from "./localized.validations";

export const serviceSchema = z.object({
  title: localizedText(160),
  subtitle: localizedText(160),
  description: localizedText(1000),
});

export const resumeItemSchema = z.object({
  category: z.enum(resumeCategories),
  organization: localizedText(160),
  title: localizedText(160),
  period: localizedText(80),
  content: localizedText(1000),
});

export const socialLinkSchema = z.object({
  platform: z.enum(socialPlatforms),
  visible: z.boolean().default(true),
  href: z.string().trim().pipe(z.union([z.literal(""), z.url({ protocol: /^https?$/ }).max(500)])),
}).refine((link) => !link.visible || Boolean(link.href), { path: ["href"] });

export const servicesSchema = z.array(serviceSchema).max(30);
export const resumeSchema = z.array(resumeItemSchema).max(50);
export const socialLinksSchema = z
  .array(socialLinkSchema)
  .max(socialPlatforms.length)
  .refine((links) => new Set(links.map((link) => link.platform)).size === links.length);
