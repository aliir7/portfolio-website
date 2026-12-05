import { z } from "zod";
import { imageTypes, pdfType, uploadFolders } from "@/lib/upload";

export const uploadSchema = z.object({
  folder: z.enum(uploadFolders),
  contentType: z.enum([...imageTypes, pdfType]),
}).refine(({ folder, contentType }) => contentType !== pdfType || folder === uploadFolders.profile);
