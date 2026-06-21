import type { WeatherProvider } from '../base.js'
import type { ForecastEntry, MarineForecastEntry } from '../../types.js'
import { msToWindSpeed } from '../../utils/conversions.js'

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`)
  return res.json() as Promise<T>
}

export const openMeteoProvider: WeatherProvider = {
  name: 'open-meteo',
  capabilities: ['forecast', 'marine_forecast'],

  async getForecast(lat: number, lon: number, days: number): Promise<ForecastEntry[]> {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      hourly: 'wind_speed_10m,wind_gusts_10m,wind_direction_10m,temperature_2m,cloud_cover,precipitation',
      forecast_days: String(days),
      wind_speed_unit: 'ms',
      timezone: 'auto',
    })
    const data = await fetchJson<{
      hourly: {
        time: string[]
        wind_speed_10m: number[]
        wind_gusts_10m: number[]
        wind_direction_10m: number[]
        temperature_2m: number[]
        cloud_cover: number[]
        precipitation: number[]
      }
    }>(`https://api.open-meteo.com/v1/forecast?${params}`)

    return data.hourly.time.map((timestamp, i) => ({
      timestamp,
      windSpeed: msToWindSpeed(data.hourly.wind_speed_10m[i]),
      windGust: msToWindSpeed(data.hourly.wind_gusts_10m[i]),
      windDirection: data.hourly.wind_direction_10m[i],
      temperature: data.hourly.temperature_2m[i],
      cloudCover: data.hourly.cloud_cover[i],
      precipitation: data.hourly.precipitation[i],
    }))
  },

  async getMarineForecast(lat: number, lon: number, days: number): Promise<MarineForecastEntry[]> {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      hourly: 'wave_height,wave_period,wave_direction',
      forecast_days: String(days),
      timezone: 'auto',
    })
    const data = await fetchJson<{
      hourly: {
        time: string[]
        wave_height: number[]
        wave_period: number[]
        wave_direction: number[]
      }
    }>(`https://marine-api.open-meteo.com/v1/marine?${params}`)

    return data.hourly.time.map((timestamp, i) => ({
      timestamp,
      waveHeight: data.hourly.wave_height[i],
      wavePeriod: data.hourly.wave_period[i],
      waveDirection: data.hourly.wave_direction[i],
    }))
  },
}
