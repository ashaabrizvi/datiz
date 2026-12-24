import { dayCount } from '@/lib/puzzles/date'

export interface Reminder {
  email: string
  token: string
  number: number
  /** The puzzle's title. It never names the bug. */
  title: string
  streak: number
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** The daily email. Never says what the bug is. */
export function reminderEmail(r: Reminder, siteUrl: string) {
  const play = `${siteUrl}/today`
  const stop = `${siteUrl}/unsubscribe?t=${r.token}`
  const intro = 'AI wrote the query. Find the mistake. It takes about 60 seconds.'
  const streak = r.streak > 0 ? `Your streak is ${dayCount(r.streak)}. Play today to keep it.` : null
  const why = 'You get this email because you turned on the daily email in Datiz.'

  const text = [`Puzzle ${r.number} is ready: ${r.title}`, intro, ...(streak ? [streak] : []), `Play today's puzzle: ${play}`, `${why}\nStop these emails: ${stop}`].join('\n\n')
  const p = (s: string, style = '') => `<p style="margin:0 0 16px;${style}">${s}</p>`
  const html = `<!doctype html><html lang="en"><body style="margin:0;padding:24px;font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#2b1a14;background:#ffffff">
<div style="max-width:480px">
<img src="${siteUrl}/brand/datiz-icon-512.png" width="48" height="48" alt="Datiz" style="display:block;border:0;margin-bottom:16px">
<h1 style="margin:0 0 8px;font-size:22px;line-height:1.3">Puzzle ${r.number} is ready</h1>
${p(escape(r.title), 'font-weight:bold')}
${p(intro)}
${streak ? p(streak) : ''}
<p style="margin:0 0 32px"><a href="${play}" style="display:inline-block;padding:14px 20px;border-radius:8px;background:#C93C22;color:#ffffff;font-weight:bold;text-decoration:none">Play today&#39;s puzzle</a></p>
<p style="margin:0;font-size:13px;color:#6b5349">${why}<br><a href="${stop}" style="color:#6b5349">Stop these emails</a></p>
</div></body></html>`

  return {
    to: r.email,
    subject: `Puzzle ${r.number} is ready`,
    text,
    html,
    // Mail apps show their own unsubscribe button for these, which works in one tap.
    headers: {
      'List-Unsubscribe': `<${siteUrl}/api/reminder/unsubscribe?t=${r.token}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  }
}
