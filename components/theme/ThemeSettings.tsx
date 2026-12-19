'use client'
import { THEME_PREFS, type ThemePref } from '@/lib/theme'
import { useTheme } from './useTheme'
import { CheckIcon } from '@/components/ui/Icons'

const LABELS: Record<ThemePref, { title: string; note: string }> = {
  auto: { title: 'Auto', note: 'Follows your device' },
  light: { title: 'Light', note: 'Sunrise' },
  dark: { title: 'Dark', note: 'Ink' },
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
              className={`flex min-h-[64px] cursor-pointer flex-col items-center justify-center gap-1 rounded-control bg-card px-3 py-3 text-center has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus ${checked ? 'border-2 border-accent' : 'border border-control hover:border-text'}`}
            >
              <input
                type="radio"
                name="theme"
                value={p}
                checked={checked}
                onChange={() => setPref(p)}
                className="sr-only"
              />
              <span className="inline-flex items-center gap-1 text-[14px] font-semibold text-text">
                {checked && <CheckIcon />}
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
