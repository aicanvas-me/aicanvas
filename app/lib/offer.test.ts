import { describe, expect, it } from 'vitest'
import { newYearLive } from './offer'

describe('newYearLive', () => {
  it('runs from 20 December to the end of 7 January, Berlin time', () => {
    expect(newYearLive(Date.parse('2026-12-19T23:59:59+01:00'))).toBe(false)
    expect(newYearLive(Date.parse('2026-12-20T00:00:00+01:00'))).toBe(true)
    expect(newYearLive(Date.parse('2027-01-07T23:59:59+01:00'))).toBe(true)
    expect(newYearLive(Date.parse('2027-01-08T00:00:00+01:00'))).toBe(false)
  })
})
