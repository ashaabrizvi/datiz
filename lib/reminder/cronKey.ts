// The hourly job and the send route run in the same Worker. The job proves who it is with a
// key derived from a secret both already have, so there is no extra secret to set up. The
// database key itself is never sent, and it cannot be worked out from this one.
export async function reminderCronKey(secret: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode('datiz daily reminder v1'))
  return Array.from(new Uint8Array(sig), b => b.toString(16).padStart(2, '0')).join('')
}

/** Takes the same time wherever the first difference is. */
export function sameKey(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}
