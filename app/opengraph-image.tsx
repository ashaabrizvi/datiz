import { OG_ALT, OG_SIZE, renderSocialImage } from '@/lib/og/render'

export const alt = OG_ALT
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return renderSocialImage()
}
