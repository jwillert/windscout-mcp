import { describe, it, expect } from 'vitest'
import { ProviderRegistry } from '../../src/providers/registry'
import type { WeatherProvider } from '../../src/providers/base'
import type { Spot, LiveData, ForecastEntry, MarineForecastEntry, TideEntry } from '../../src/types'

const mockForecastProvider: WeatherProvider = {
  name: 'mock-forecast',
  capabilities: ['forecast'],
  getForecast: async () => [] as ForecastEntry[],
}

const mockWindfinderProvider: WeatherProvider = {
  name: 'mock-windfinder',
  capabilities: ['search_spots', 'live_measurements', 'tides'],
  searchSpots: async () => [] as Spot[],
  getLiveMeasurements: async () => null,
  getTides: async () => [] as TideEntry[],
}

describe('ProviderRegistry', () => {
  it('dispatches to the provider with the matching capability', () => {
    const registry = new ProviderRegistry([mockForecastProvider, mockWindfinderProvider])
    expect(registry.getProvider('forecast')).toBe(mockForecastProvider)
    expect(registry.getProvider('search_spots')).toBe(mockWindfinderProvider)
    expect(registry.getProvider('tides')).toBe(mockWindfinderProvider)
  })

  it('returns undefined when no provider has the capability', () => {
    const registry = new ProviderRegistry([mockForecastProvider])
    expect(registry.getProvider('tides')).toBeUndefined()
  })
})
