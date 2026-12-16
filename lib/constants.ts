export const TRACKS = {
  sql: { label: 'SQL', tag: 'SQL_', color: 'var(--track-sql)' },
  python: { label: 'Python', tag: 'PY_', color: 'var(--track-python)' },
  excel: { label: 'Excel', tag: 'XL_', color: 'var(--track-excel)' },
  biz: { label: 'Business Case', tag: 'BIZ_', color: 'var(--track-biz)' },
} as const

export type Track = keyof typeof TRACKS

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const
export type Difficulty = typeof DIFFICULTIES[number]

// Keep in sync with v_levels in record_attempt() (supabase/migrations/004_phase0_hardening.sql).
export const LEVELS = [0, 100, 250, 500, 1000, 2000, 4000, 7500, 12000, 20000]

export function getLevel(xp: number): number {
  return LEVELS.filter(threshold => xp >= threshold).length
}

export function xpToNextLevel(xp: number): { current: number; needed: number; level: number } {
  const level = getLevel(xp)
  const current = xp - (LEVELS[level - 1] ?? 0)
  const needed = (LEVELS[level] ?? LEVELS[LEVELS.length - 1]) - (LEVELS[level - 1] ?? 0)
  return { current, needed, level }
}
