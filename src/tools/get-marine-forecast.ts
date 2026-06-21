import { z } from 'zod'
import type { ProviderRegistry } from '../providers/registry.js'
import type { ToolResult, MarineForecastEntry } from '../types.js'

export const GetMarineForecastInput = z.object({
  lat: z.number().min(-90).max(90).describe('Latitude'),
  lon: z.number().min(-180).max(180).describe('Longitude'),
  days: z.number().int().min(1).max(7).default(7).describe('Number of forecast days (default: 7)'),
})

export async function getMarineForecast(
  registry: ProviderRegistry,
  input: z.infer<typeof GetMarineForecastInput>
): Promise<ToolResult<MarineForecastEntry[]>> {
  const provider = registry.getProvider('marine_forecast')
  if (!provider?.getMarineForecast) {
    return { data: null, source: 'none', retrievedAt: new Date().toISOString(), error: 'No provider supports marine_forecast' }
  }
  try {
    const data = await provider.getMarineForecast(input.lat, input.lon, input.days)
    return { data, source: provider.name, retrievedAt: new Date().toISOString() }
  } catch (e) {
    return { data: null, source: provider.name, retrievedAt: new Date().toISOString(), error: String(e) }
  }
}
