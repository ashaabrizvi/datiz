import { describe, expect, it } from 'vitest'
import { DEFAULT_AI_MODEL, resolveModel } from '@/lib/ai/explain'

describe('resolveModel', () => {
  it('defaults to Claude Haiku 5.5', () => {
    expect(DEFAULT_AI_MODEL).toBe('claude-haiku-5-5')
    expect(resolveModel(undefined)).toBe('claude-haiku-5-5')
  })
  it('treats an empty or blank setting as unset', () => {
    expect(resolveModel('')).toBe('claude-haiku-5-5')
    expect(resolveModel('   ')).toBe('claude-haiku-5-5')
  })
  it('uses AI_MODEL when set', () => {
    expect(resolveModel(' claude-sonnet-5-5 ')).toBe('claude-sonnet-5-5')
  })
})
