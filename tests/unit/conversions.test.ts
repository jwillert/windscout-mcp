import { describe, it, expect } from 'vitest'
import { msToWindSpeed, kelvinToCelsius } from '../../src/utils/conversions'

describe('msToWindSpeed', () => {
  it('converts m/s to all units', () => {
    const result = msToWindSpeed(10)
    expect(result.ms).toBeCloseTo(10, 2)
    expect(result.kmh).toBeCloseTo(36, 2)
    expect(result.kn).toBeCloseTo(19.44, 1)
  })

  it('returns zero for zero input', () => {
    const result = msToWindSpeed(0)
    expect(result.ms).toBe(0)
    expect(result.kmh).toBe(0)
    expect(result.kn).toBe(0)
  })
})

describe('kelvinToCelsius', () => {
  it('converts Kelvin to Celsius', () => {
    expect(kelvinToCelsius(273.15)).toBeCloseTo(0, 2)
    expect(kelvinToCelsius(297.15)).toBeCloseTo(24, 2)
  })
})
