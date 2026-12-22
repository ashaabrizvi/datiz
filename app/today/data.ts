import 'server-only'
import { cache } from 'react'
import { learnerTimeZone } from '@/lib/puzzles/learnerZone'
import { getTodayPuzzle } from '@/lib/puzzles/server'

export const loadToday = cache(async () => getTodayPuzzle(await learnerTimeZone()))
