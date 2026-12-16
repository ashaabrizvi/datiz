import type { NextConfig } from 'next'

// Canonical host is datizdaily.com. These redirects are a fallback: the
// primary redirects are set on the domains in Vercel (see docs/DOMAIN.md).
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
