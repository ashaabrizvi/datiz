import type { MetadataRoute } from 'next'
import { getPublicAnswers } from '@/lib/puzzles/server'
import { SITE_URL } from '@/lib/site'

// Built on each request, because one more puzzle page becomes public every day.
export const dynamic = 'force-dynamic'

const PAGES = ['', '/today', '/past', '/sample', '/privacy', '/terms', '/contact']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const answers = await getPublicAnswers().catch(e => {
    console.error('sitemap: puzzle pages left out', e)
    return []
  })
  return [...PAGES, ...answers.map(p => `/puzzle/${p.number}`)].map(path => ({ url: `${SITE_URL}${path}` }))
}
