import type { NextConfig } from 'next'

// Canonical host is datizdaily.com. The other domains are added to the
// Netlify project as aliases, and these redirects send them to the canonical
// host with a permanent redirect (see docs/DOMAIN.md).
const OTHER_HOSTS = ['dailydatiz.com', 'www.dailydatiz.com', 'www.datizdaily.com']

const nextConfig: NextConfig = {
  async redirects() {
    return OTHER_HOSTS.map(host => ({
      source: '/:path*',
      has: [{ type: 'host' as const, value: host }],
      destination: 'https://datizdaily.com/:path*',
      permanent: true,
    }))
  },
}

export default nextConfig
