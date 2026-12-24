import { reminderEmail, type Reminder } from './email'

export interface Claimed extends Reminder {
  userId: string
}

/** `rejected`: the mail service said no, so nothing was sent. `unknown`: no clear answer, so some may have gone out. */
export type SendResult = 'sent' | 'rejected' | 'unknown'

export interface SendDeps {
  /** Up to 100 due emails, already marked as sent in the database. */
  claim: () => Promise<Claimed[]>
  sendBatch: (emails: ReturnType<typeof reminderEmail>[]) => Promise<SendResult>
  /** Puts players back so the next hour tries again. */
  release: (userIds: string[]) => Promise<void>
  siteUrl: string
}

const BATCHES_PER_RUN = 5

/**
 * Sends the emails that are due. They are marked as sent first, so a crash or an unclear
 * answer means one missed email, never two in a day.
 */
export async function sendDueReminders({ claim, sendBatch, release, siteUrl }: SendDeps): Promise<{ sent: number; released: number; unknown: number }> {
  const out = { sent: 0, released: 0, unknown: 0 }
  for (let i = 0; i < BATCHES_PER_RUN; i++) {
    const due = await claim()
    if (due.length === 0) break
    const result = await sendBatch(due.map(r => reminderEmail(r, siteUrl)))
    if (result === 'sent') {
      out.sent += due.length
      continue
    }
    if (result === 'rejected') {
      await release(due.map(r => r.userId))
      out.released += due.length
    } else {
      out.unknown += due.length
    }
    // Something is wrong with sending, for example a daily limit. Leave the rest for the next hour.
    break
  }
  return out
}
