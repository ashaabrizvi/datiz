import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'
import { DAILY_REMINDER_LIVE } from '@/lib/features'
import { reminderCronKey, sameKey } from '@/lib/reminder/cronKey'
import { reminderEmail } from '@/lib/reminder/email'
import { sendDueReminders, type Claimed, type SendResult } from '@/lib/reminder/send'
import { zoneLabel } from '@/lib/reminder/zone'
import { SQL_PUZZLES } from '@/puzzles/sql'

const TOKEN = '3f0c1f6e-8f3b-4c55-9a53-0d5b1c0e7a11'
const player = (i: number): Claimed => ({ userId: `u${i}`, email: `p${i}@a.test`, token: TOKEN, number: 12, title: 'Rental fees with add-ons', streak: 4 })

function run(batches: number[], results: SendResult[]) {
  const sent: number[] = []
  const released: string[] = []
  let claims = 0
  return sendDueReminders({
    siteUrl: 'https://x.test',
    claim: async () => Array.from({ length: batches[claims++] ?? 0 }, (_, i) => player(i)),
    sendBatch: async e => (sent.push(e.length), results[sent.length - 1] ?? 'sent'),
    release: async ids => void released.push(...ids),
  }).then(out => ({ out, sent, released, claims }))
}

describe('sending the daily email', () => {
  it('sends every batch, then stops', async () => {
    const r = await run([100, 30], [])
    expect(r.out).toEqual({ sent: 130, released: 0, unknown: 0 })
    expect(r.sent).toEqual([100, 30])
  })
  it('puts players back when the mail service says no, and stops asking', async () => {
    const r = await run([100, 100, 100], ['sent', 'rejected'])
    expect(r.out).toEqual({ sent: 100, released: 100, unknown: 0 })
    expect(r.released).toHaveLength(100)
    expect(r.claims).toBe(2)
  })
  it('does not send again when it is not clear whether the emails went out', async () => {
    const r = await run([50, 50], ['unknown'])
    expect(r.out).toEqual({ sent: 0, released: 0, unknown: 50 })
    expect(r.released).toEqual([])
  })
  it('one run is limited', async () => {
    expect((await run(Array(50).fill(100), [])).out.sent).toBe(500)
  })
})

describe('the daily email', () => {
  const mail = reminderEmail(player(1), 'https://x.test')
  it('has a stop link in the text, the html and the mail app button', () => {
    for (const s of [mail.text, mail.html]) expect(s).toContain(`https://x.test/unsubscribe?t=${TOKEN}`)
    expect(mail.headers['List-Unsubscribe']).toBe(`<https://x.test/api/reminder/unsubscribe?t=${TOKEN}>`)
    expect(mail.headers['List-Unsubscribe-Post']).toBe('List-Unsubscribe=One-Click')
  })
  it('mentions the streak only when there is one', () => {
    expect(mail.text).toContain('Your streak is 4 days.')
    const none = reminderEmail({ ...player(1), streak: 0 }, 'https://x.test')
    expect(none.text + none.html).not.toContain('streak')
  })
  it('never gives an answer away', () => {
    for (const p of SQL_PUZZLES) {
      const m = reminderEmail({ ...player(1), number: p.number, title: p.title }, 'https://x.test')
      for (const s of [p.explanation, p.whyAi, ...p.options.map(o => o.text)]) expect(m.text + m.html).not.toContain(s)
    }
  })
  it('treats the title as text', () => {
    expect(reminderEmail({ ...player(1), title: 'a <b> & c' }, 'https://x.test').html).toContain('a &lt;b&gt; &amp; c')
  })
})

describe('zoneLabel', () => {
  it('uses the zone name, not an old city name', () => {
    expect(zoneLabel('Asia/Calcutta')).toBe('India Standard Time')
    expect(zoneLabel('Asia/Calcutta')).toBe(zoneLabel('Asia/Kolkata'))
    expect(zoneLabel('nonsense')).toBe('nonsense')
  })
})

describe('the hourly job', () => {
  it('has a key of its own that does not contain the secret', async () => {
    const a = await reminderCronKey('sb_secret_one')
    expect(a).toMatch(/^[0-9a-f]{64}$/)
    expect(a).not.toBe(await reminderCronKey('sb_secret_two'))
    expect(sameKey(a, a)).toBe(true)
    expect(sameKey(a, a.slice(1))).toBe(false)
    expect(sameKey(a, `${a.slice(0, -1)}${a.endsWith('0') ? '1' : '0'}`)).toBe(false)
  })
  it('does nothing while the switch is off', () => {
    const read = (f: string) => readFileSync(f, 'utf8')
    expect(read('cloudflare/worker.mjs')).toContain('if (!DAILY_REMINDER_LIVE) return')
    expect(read('app/api/reminder/send/route.ts')).toContain('if (!DAILY_REMINDER_LIVE) return')
    expect(read('app/api/reminder/route.ts')).toContain('if (on && !DAILY_REMINDER_LIVE) return')
    expect(read('lib/reminder/server.ts')).toContain('if (!DAILY_REMINDER_LIVE) return null')
    // Turn this on in the same change as docs/DOMAIN_SWITCH.md 3.5.
    expect(DAILY_REMINDER_LIVE).toBe(false)
  })
})
