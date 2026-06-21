import { z } from 'zod'
import type { ProviderRegistry } from '../providers/registry.js'
import type { ToolResult, ForecastEntry } from '../types.js'

export const GetForecastInput = z.object({
  lat: z.number().min(-90).max(90).describe('Latitude'),
  lon: z.number().min(-180).max(180).describe('Longitude'),
  days: z.number().int().min(1).max(16).default(7).describe('Number of forecast days (default: 7)'),
})

export async function getForecast(
  registry: ProviderRegistry,
  input: z.infer<typeof GetForecastInput>
): Promise<ToolResult<ForecastEntry[]>> {
  const provider = registry.getProvider('forecast')
  if (!provider?.getForecast) {
    return { data: null, source: 'none', retrievedAt: new Date().toISOString(), error: 'No provider supports forecast' }
  }
  try {
    const data = await provider.getForecast(input.lat, input.lon, input.days)
    return { data, source: provider.name, retrievedAt: new Date().toISOString() }
  } catch (e) {
    return { data: null, source: provider.name, retrievedAt: new Date().toISOString(), error: String(e) }
  }
}
