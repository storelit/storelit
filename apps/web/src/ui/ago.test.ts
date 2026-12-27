import { describe, expect, it } from 'vitest'
import { ago } from './ago'

describe('ago', () => {
  const now = Date.parse('2026-12-27T12:00:00Z')
  const before = (minutes: number) => ago(new Date(now - minutes * 60_000), now)
  const words = (n: number, unit: Intl.RelativeTimeFormatUnit) =>
    new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(n, unit)
  it('says how long ago in the largest whole unit', () => {
    expect(before(0.5)).toBe(words(0, 'second'))
    expect(before(5)).toBe(words(-5, 'minute'))
    expect(before(59.9)).toBe(words(-59, 'minute'))
    expect(before(60)).toBe(words(-1, 'hour'))
    expect(before(60 * 30)).toBe(words(-1, 'day'))
    expect(before(60 * 24 * 10)).toBe(words(-1, 'week'))
  })
  it('gives the date once it is more than about a month ago', () => {
    const long = new Date(now - 60 * 24 * 60 * 60_000)
    expect(ago(long, now)).toBe(new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(long))
  })
})
