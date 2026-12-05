export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"] as const;
export const pdfType = "application/pdf";

export const uploadFolders = {
  blog: "portfolio/blog",
  projects: "portfolio/projects",
  site: "portfolio/site",
  profile: "portfolio/profile",
} as const;

export type UploadFolder = (typeof uploadFolders)[keyof typeof uploadFolders];
