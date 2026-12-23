/**
 * The Supabase browser library is about a quarter of the JavaScript on a page, and most
 * visitors never need it. Load it on demand so buttons respond sooner on phones.
 */
export function loadClient() {
  return import('./client').then(m => m.createClient())
}

/** True when this browser holds a session cookie. Only a hint: the server still checks the session. */
export function hasSessionCookie(cookie: string): boolean {
  return /(?:^|;\s*)sb-[^=;]*-auth-token(?:\.\d+)?=[^;]/.test(cookie)
}
