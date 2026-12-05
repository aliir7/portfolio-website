"use server";

import { randomUUID } from "node:crypto";
import { generateClientTokenFromReadWriteToken } from "@vercel/blob/client";
import { env } from "@/lib/env";
import { MAX_UPLOAD_BYTES } from "@/lib/upload";
import { runAdminAction } from "@/lib/utils/admin-action";
import { uploadSchema } from "@/lib/validations/upload.validations";

export async function authorizeUpload(input: unknown) {
  return runAdminAction({
    name: "upload.authorize",
    schema: uploadSchema,
    input,
    revalidate: false,
    messages: { invalid: "actions.upload.invalid", success: "actions.upload.authorized" },
    run: async ({ folder, contentType }, { t }) => {
      if (!env.BLOB_READ_WRITE_TOKEN) throw new Error(t("actions.upload.configMissing"));
      const pathname = `${folder}/${randomUUID()}.${contentType.split("/")[1]}`;
      const token = await generateClientTokenFromReadWriteToken({
        token: env.BLOB_READ_WRITE_TOKEN,
        pathname,
        allowedContentTypes: [contentType],
        maximumSizeInBytes: MAX_UPLOAD_BYTES,
        validUntil: Date.now() + 10 * 60 * 1000,
        allowOverwrite: false,
      });
      return { pathname, token };
    },
  });
}
