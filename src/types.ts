export interface WindSpeed {
  kn: number
  kmh: number
  ms: number
}

export interface Spot {
  id: string       // Windfinder URL slug, e.g. "tarifa"
  name: string
  country: string
  lat: number
  lon: number
}

export interface LiveData {
  timestamp: string
  windSpeed: WindSpeed
  windGust: WindSpeed
  windDirection: number    // degrees 0–360
  temperature: number      // °C
  cloudCover?: number      // % 0–100 (not always reported by stations)
}

export interface ForecastEntry {
  timestamp: string
  windSpeed: WindSpeed
  windGust: WindSpeed
  windDirection: number
  temperature: number      // °C
  cloudCover: number       // %
  precipitation: number    // mm
}

export interface MarineForecastEntry {
  timestamp: string
  waveHeight: number       // m
  wavePeriod: number       // s
  waveDirection: number    // degrees
}

export interface TideEntry {
  timestamp: string
  type: 'high' | 'low' | 'up' | 'down'
  height: number           // m
}

export interface ToolResult<T> {
  data: T | null
  source: string
  retrievedAt: string
  error?: string
}
