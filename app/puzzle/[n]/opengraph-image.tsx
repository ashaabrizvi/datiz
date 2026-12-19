import { OG_SIZE, renderPuzzleImage } from '@/lib/og/render'

export const size = OG_SIZE
export const contentType = 'image/png'
export const alt = 'Datiz daily puzzle'

// Only the number is shown. Never the answer, the bug type or the query.
export default async function Image({ params }: { params: Promise<{ n: string }> }) {
  const { n } = await params
  const num = Number(n)
  return renderPuzzleImage(Number.isInteger(num) && num > 0 && num < 100000 ? num : null)
}
