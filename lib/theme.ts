// Theme preference: 'light' (Sunrise) is the default, 'dark' is Ink, 'auto' follows the device.
// The choice lives in localStorage (fast, before paint) and, when signed in, in
// profiles.theme_pref (follows the user across devices).

export type ThemePref = 'auto' | 'light' | 'dark'
export const THEME_PREFS: ThemePref[] = ['auto', 'light', 'dark']
export const THEME_STORAGE_KEY = 'datiz-theme'
export const THEME_EVENT = 'datiz-theme-change'

export function isThemePref(v: unknown): v is ThemePref {
  return v === 'auto' || v === 'light' || v === 'dark'
}

/**
 * Runs inline at the start of <body>, before first paint. Sets data-theme for a
 * saved choice. With no choice there is no attribute and the page stays light;
 * data-theme="auto" lets the CSS follow prefers-color-scheme. Then copies the resolved --bg into
 * <meta name="theme-color"> so the phone browser bar matches. The color is read
 * from the stylesheet, so globals.css stays the only place colors live.
 * Keep it tiny and dependency free.
 */
export const THEME_COLOR_SNIPPET = `var m=document.querySelector('meta[name="theme-color"]');if(!m){m=document.createElement('meta');m.setAttribute('name','theme-color');document.head.appendChild(m)}m.setAttribute('content',getComputedStyle(document.documentElement).getPropertyValue('--bg').trim())`

export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t==='light'||t==='dark'||t==='auto')document.documentElement.setAttribute('data-theme',t)}catch(e){}try{${THEME_COLOR_SNIPPET}}catch(e){}`

/** Copy the current page background into the theme-color meta. Client only. */
export function syncThemeColor() {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  if (!meta) {
    meta = document.createElement('meta')
    meta.setAttribute('name', 'theme-color')
    document.head.appendChild(meta)
  }
  meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--bg').trim())
}

/** Apply a preference to the page now. Client only. */
export function applyThemePref(pref: ThemePref) {
  const root = document.documentElement
  root.setAttribute('data-theme', pref)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, pref)
  } catch {
    // Storage can be blocked. The page still switches for this visit.
  }
  syncThemeColor()
  window.dispatchEvent(new Event(THEME_EVENT))
}

/** Current stored preference. Client only. */
export function readThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY)
    return isThemePref(v) ? v : 'light'
  } catch {
    return 'light'
  }
}

/** Which theme is showing right now, after resolving Auto. Client only. */
export function resolvedTheme(): 'light' | 'dark' {
  const pref = readThemePref()
  if (pref !== 'auto') return pref
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}
