import { describe, it, expect, beforeAll } from 'vitest'
import { readFileSync } from 'fs'
import { resolve } from 'path'
import {
  parseSpotFromForecastPage,
  parseLiveDataFromReportPage,
  parseForecastFromForecastPage,
  parseTidesFromForecastPage,
} from '../../src/providers/windfinder/scraper.js'

let forecastHtml: string
let reportHtml: string

beforeAll(() => {
  forecastHtml = readFileSync(
    resolve('tests/fixtures/windfinder-weatherforecast.html'),
    'utf-8'
  )
  reportHtml = readFileSync(
    resolve('tests/fixtures/windfinder-report.html'),
    'utf-8'
  )
})

describe('parseSpotFromForecastPage', () => {
  it('extracts spot id, name, country, lat, lon', () => {
    const spot = parseSpotFromForecastPage(forecastHtml)
    expect(spot).not.toBeNull()
    expect(spot!.id).toBe('tarifa')
    expect(spot!.name).toContain('Tarifa')
    expect(spot!.country).toBe('Spain')
    expect(spot!.lat).toBeCloseTo(36.01, 1)
    expect(spot!.lon).toBeCloseTo(-5.59, 1)
  })
})

describe('parseLiveDataFromReportPage', () => {
  it('extracts live conditions from station data', () => {
    const live = parseLiveDataFromReportPage(reportHtml)
    expect(live).not.toBeNull()
    expect(live!.windSpeed.ms).toBeGreaterThan(0)
    expect(live!.windSpeed.kn).toBeGreaterThan(0)
    expect(live!.windSpeed.kmh).toBeGreaterThan(0)
    expect(live!.windDirection).toBeGreaterThanOrEqual(0)
    expect(live!.windDirection).toBeLessThanOrEqual(360)
    expect(live!.temperature).toBeGreaterThan(-50)
    expect(live!.temperature).toBeLessThan(60)
    expect(live!.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })
})

describe('parseForecastFromForecastPage', () => {
  it('returns an array of forecast entries', () => {
    const forecast = parseForecastFromForecastPage(forecastHtml)
    expect(forecast.length).toBeGreaterThan(10)
    const entry = forecast[0]
    expect(entry.windSpeed.ms).toBeGreaterThanOrEqual(0)
    expect(entry.windGust.kn).toBeGreaterThanOrEqual(0)
    expect(entry.windDirection).toBeGreaterThanOrEqual(0)
    expect(entry.windDirection).toBeLessThanOrEqual(360)
    expect(entry.temperature).toBeGreaterThan(-50)
    expect(entry.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })
})

describe('parseTidesFromForecastPage', () => {
  it('returns an array (may be empty for non-tidal spots)', () => {
    const tides = parseTidesFromForecastPage(forecastHtml)
    expect(Array.isArray(tides)).toBe(true)
    if (tides.length > 0) {
      expect(['high', 'low']).toContain(tides[0].type)
      expect(tides[0].height).toBeGreaterThanOrEqual(0)
      expect(tides[0].timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    }
  })
})
