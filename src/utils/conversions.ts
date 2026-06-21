import type { WindSpeed } from '../types.js'

export function msToWindSpeed(ms: number): WindSpeed {
  if (ms < 0) throw new RangeError(`Wind speed cannot be negative: ${ms}`)
  return {
    ms: Math.round(ms * 100) / 100,
    kmh: Math.round(ms * 3.6 * 100) / 100,
    kn: Math.round(ms * 1.94384 * 100) / 100,
  }
}

export function kelvinToCelsius(k: number): number {
  if (k < 0) throw new RangeError(`Invalid Kelvin value: ${k}`)
  return Math.round((k - 273.15) * 10) / 10
}
