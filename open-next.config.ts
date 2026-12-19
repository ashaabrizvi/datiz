import { defineCloudflareConfig } from '@opennextjs/cloudflare'
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache'

// Static assets cache: no R2 bucket needed, which keeps Datiz on the free plan.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
})
