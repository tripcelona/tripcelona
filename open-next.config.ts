// Cloudflare Workers build (fallback host). Vercel ignores this file.
// Docs: https://opennext.js.org/cloudflare/caching
import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import doQueue from "@opennextjs/cloudflare/overrides/queue/do-queue";
import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
import kvNextTagCache from "@opennextjs/cloudflare/overrides/tag-cache/kv-next-tag-cache";

export default defineCloudflareConfig({
  // Cached pages and "use cache" data live in R2.
  incrementalCache: r2IncrementalCache,
  // updateTag()/revalidateTag() from the admin are tracked in KV.
  tagCache: kvNextTagCache,
  // Time-based revalidation runs in a Durable Object.
  queue: doQueue,
});
