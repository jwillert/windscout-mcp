import type { Spot, LiveData, ForecastEntry, MarineForecastEntry, TideEntry } from '../types.js'

export type Capability =
  | 'search_spots'
  | 'live_measurements'
  | 'forecast'
  | 'marine_forecast'
  | 'tides'

export interface WeatherProvider {
  name: string
  capabilities: Capability[]
  searchSpots?(query: string): Promise<Spot[]>
  getLiveMeasurements?(spotId: string): Promise<LiveData | null>
  getForecast?(lat: number, lon: number, days: number): Promise<ForecastEntry[]>
  getMarineForecast?(lat: number, lon: number, days: number): Promise<MarineForecastEntry[]>
  getTides?(spotId: string, days: number): Promise<TideEntry[]>
}
