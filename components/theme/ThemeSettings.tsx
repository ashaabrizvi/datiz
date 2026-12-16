'use client'
import { THEME_PREFS, type ThemePref } from '@/lib/theme'
import { useTheme } from './useTheme'

const LABELS: Record<ThemePref, { title: string; note: string }> = {
  auto: { title: 'Auto', note: 'Follows your device' },
  light: { title: 'Light', note: 'Sunrise' },
  dark: { title: 'Dark', note: 'Dusk' },
}

/** Auto / Light / Dark picker for the Settings page. */
export function ThemeSettings() {
  const { pref, setPref } = useTheme()

  return (
    <fieldset>
      <legend className="mb-3 font-sans text-[15px] font-semibold text-text">Theme</legend>
      <div className="grid grid-cols-3 gap-2">
        {THEME_PREFS.map(p => {
          const checked = pref === p
          return (
            <label
              key={p}
              className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border px-3 py-3 text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${checked ? 'border-accent bg-chip-bg' : 'border-border bg-card hover:border-accent'}`}
            >
              <input
                type="radio"
                name="theme"
                value={p}
                checked={checked}
                onChange={() => setPref(p)}
                className="sr-only"
              />
              <span className={`text-[14px] font-semibold ${checked ? 'text-chip-text' : 'text-text'}`}>
                {checked && <span aria-hidden="true">✓ </span>}
                {LABELS[p].title}
              </span>
              <span className="text-[12px] text-muted">{LABELS[p].note}</span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
