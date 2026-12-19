import { CONTACT_EMAIL } from '@/lib/site'

// The contact inbox needs the domain. Until it is bought, pages hide the address.
// Set this to true once mail to CONTACT_EMAIL is delivered. See docs/DECISIONS.md.
export const CONTACT_EMAIL_LIVE = false

export const CONTACT_EMAIL_OR_NULL: string | null = CONTACT_EMAIL_LIVE ? CONTACT_EMAIL : null
