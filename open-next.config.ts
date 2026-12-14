import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// No incremental cache: the storefront client keeps ERP responses itself, in
// memory and in KV (src/lib/storefront/swr-cache.ts).
export default defineCloudflareConfig();
