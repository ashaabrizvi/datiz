import { redirect } from 'next/navigation'

// Share links point at /today. This path exists for the per puzzle social image.
export default function PuzzlePage() {
  redirect('/today')
}
