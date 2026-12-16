import 'server-only'
import { Resend } from 'resend'
import { EARLY_OFFER_SEATS } from '@/lib/site'

export async function sendWaitlistConfirmation(email: string, position: number | null): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.warn('[waitlist] RESEND_API_KEY not set, skipping confirmation email')
    return false
  }
  const from = process.env.EMAIL_FROM ?? 'Datiz <hello@datizdaily.com>'
  const inOffer = position !== null && position <= EARLY_OFFER_SEATS
  const offerLine = inOffer
    ? `You are number ${position} on the list, so you get free premium for 12 months when Datiz launches.`
    : `The first ${EARLY_OFFER_SEATS} spots for free premium are taken, but the free plan stays free forever.`

  const text = [
    'Thanks for joining the Datiz early access list.',
    '',
    offerLine,
    '',
    'Datiz gives you one short data challenge a day: write the query, then catch what the AI got wrong.',
    'We will email you when it opens. No spam, and you can unsubscribe any time by replying "unsubscribe".',
    '',
    'Datiz',
    'https://datizdaily.com',
  ].join('\n')

  try {
    const resend = new Resend(key)
    const { error } = await resend.emails.send({
      from,
      to: email,
      subject: 'You are on the Datiz early access list',
      text,
    })
    if (error) {
      console.error('[waitlist] Resend error', error.name)
      return false
    }
    return true
  } catch (err) {
    console.error('[waitlist] email send failed', err instanceof Error ? err.message : 'unknown')
    return false
  }
}
