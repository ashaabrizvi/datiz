import type { NextConfig } from 'next'

// The canonical address is NEXT_PUBLIC_SITE_URL (one variable, set at build).
// When the custom domains are attached to the Worker, requests that reach it
// on one of these other hosts get a permanent redirect to the canonical host.
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://datizdaily.com').replace(/\/$/, '')
const OTHER_HOSTS = ['dailydatiz.com', 'www.dailydatiz.com', 'www.datizdaily.com', 'datizdaily.com']

const nextConfig: NextConfig = {
  async redirects() {
    const canonicalHost = new URL(SITE_URL).host
    return OTHER_HOSTS.filter(host => host !== canonicalHost).map(host => ({
      source: '/:path*',
      has: [{ type: 'host' as const, value: host }],
      destination: `${SITE_URL}/:path*`,
      permanent: true,
    }))
  },
}

export default nextConfig
