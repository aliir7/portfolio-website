import "server-only";

import { del } from "@vercel/blob";
import { after } from "next/server";
import { env } from "@/lib/env";
import { logger } from "@/lib/utils/logger";

type MaybeUrl = string | null | undefined;

// Only clean up generated files in our store after the record was successfully saved.
export function scheduleAssetCleanup(previous: MaybeUrl[], next: MaybeUrl[] = []) {
  const store = env.BLOB_STORE_ID?.replace(/^store_/, "").toLowerCase();
  if (!store || !env.BLOB_READ_WRITE_TOKEN) return;
  const prefix = `https://${store}.public.blob.vercel-storage.com/portfolio/`;
  const keep = new Set(next.map((url) => url?.split(/[?#]/)[0]));
  const removed = [...new Set(previous)].filter((url): url is string =>
    !!url && url.startsWith(prefix) && !keep.has(url) &&
    /^[a-z]+\/[a-f0-9-]{36}\.[a-z]+$/.test(url.slice(prefix.length)),
  );
  if (!removed.length) return;

  after(async () => {
    try {
      await del(removed);
    } catch {
      logger.error({ action: "blob.cleanup", count: removed.length }, "Blob cleanup failed");
    }
  });
}
