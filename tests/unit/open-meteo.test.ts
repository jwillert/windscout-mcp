import { describe, it, expect, vi, beforeEach } from 'vitest'
import { openMeteoProvider } from '../../src/providers/open-meteo/index.js'

const mockForecastResponse = {
  hourly: {
    time: ['2026-06-21T00:00', '2026-06-21T01:00'],
    wind_speed_10m: [5.5, 6.0],
    wind_gusts_10m: [8.0, 9.0],
    wind_direction_10m: [230, 235],
    temperature_2m: [20.5, 21.0],
    cloud_cover: [30, 25],
    precipitation: [0.0, 0.1],
  },
}

const mockMarineResponse = {
  hourly: {
    time: ['2026-06-21T00:00', '2026-06-21T01:00'],
    wave_height: [1.2, 1.3],
    wave_period: [8.5, 8.3],
    wave_direction: [250, 245],
  },
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn())
})

describe('openMeteoProvider.getForecast', () => {
  it('maps API response to ForecastEntry array', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockForecastResponse,
    } as Response)

    const result = await openMeteoProvider.getForecast!(36.01, -5.60, 7)

    expect(result).toHaveLength(2)
    expect(result[0].windSpeed.ms).toBeCloseTo(5.5, 1)
    expect(result[0].windSpeed.kmh).toBeCloseTo(19.8, 0)
    expect(result[0].windSpeed.kn).toBeCloseTo(10.69, 0)
    expect(result[0].windGust.ms).toBeCloseTo(8.0, 1)
    expect(result[0].windDirection).toBe(230)
    expect(result[0].temperature).toBeCloseTo(20.5, 1)
    expect(result[0].cloudCover).toBe(30)
    expect(result[0].precipitation).toBe(0.0)
    expect(result[0].timestamp).toBe('2026-06-21T00:00')
  })

  it('throws on non-ok HTTP response', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response)

    await expect(openMeteoProvider.getForecast!(36.01, -5.60, 7)).rejects.toThrow('HTTP 500')
  })
})

describe('openMeteoProvider.getMarineForecast', () => {
  it('maps marine API response to MarineForecastEntry array', async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => mockMarineResponse,
    } as Response)

    const result = await openMeteoProvider.getMarineForecast!(36.01, -5.60, 7)

    expect(result).toHaveLength(2)
    expect(result[0].waveHeight).toBeCloseTo(1.2, 1)
    expect(result[0].wavePeriod).toBeCloseTo(8.5, 1)
    expect(result[0].waveDirection).toBe(250)
    expect(result[0].timestamp).toBe('2026-06-21T00:00')
  })
})
