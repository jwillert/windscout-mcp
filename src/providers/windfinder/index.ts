import type { WeatherProvider } from '../base.js'
import type { Spot, LiveData, TideEntry } from '../../types.js'
import {
  parseSpotFromForecastPage,
  parseLiveDataFromReportPage,
  parseTidesFromForecastPage,
} from './scraper.js'

const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

async function fetchHtml(url: string): Promise<string> {
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } })
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`)
  return res.text()
}

export const windfinderProvider: WeatherProvider = {
  name: 'windfinder',
  capabilities: ['search_spots', 'live_measurements', 'tides'],

  async searchSpots(query: string): Promise<Spot[]> {
    const slug = query.trim().toLowerCase().replace(/\s+/g, '_')
    const url = `https://www.windfinder.com/weatherforecast/${slug}`
    let html: string
    try {
      html = await fetchHtml(url)
    } catch {
      return []
    }
    const spot = parseSpotFromForecastPage(html)
    return spot ? [spot] : []
  },

  async getLiveMeasurements(spotId: string): Promise<LiveData | null> {
    const html = await fetchHtml(`https://www.windfinder.com/report/${spotId}`)
    return parseLiveDataFromReportPage(html)
  },

  async getTides(spotId: string, days: number): Promise<TideEntry[]> {
    const html = await fetchHtml(
      `https://www.windfinder.com/weatherforecast/${spotId}`
    )
    const tides = parseTidesFromForecastPage(html)
    if (tides.length === 0) return []
    const cutoff = new Date()
    cutoff.setDate(cutoff.getDate() + days)
    return tides.filter(t => new Date(t.timestamp) <= cutoff)
  },
}
