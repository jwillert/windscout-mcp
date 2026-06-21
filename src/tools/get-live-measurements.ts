import { z } from 'zod'
import type { ProviderRegistry } from '../providers/registry.js'
import type { ToolResult, LiveData } from '../types.js'

export const GetLiveMeasurementsInput = z.object({
  spotId: z.string().min(1).describe('Windfinder spot slug, e.g. "tarifa". Obtain from search_spots.'),
})

export async function getLiveMeasurements(
  registry: ProviderRegistry,
  input: z.infer<typeof GetLiveMeasurementsInput>
): Promise<ToolResult<LiveData>> {
  const provider = registry.getProvider('live_measurements')
  if (!provider?.getLiveMeasurements) {
    return { data: null, source: 'none', retrievedAt: new Date().toISOString(), error: 'No provider supports live_measurements' }
  }
  try {
    const data = await provider.getLiveMeasurements(input.spotId)
    if (data === null) {
      return { data: null, source: provider.name, retrievedAt: new Date().toISOString(), error: 'No weather station at this spot' }
    }
    return { data, source: provider.name, retrievedAt: new Date().toISOString() }
  } catch (e) {
    return { data: null, source: provider.name, retrievedAt: new Date().toISOString(), error: String(e) }
  }
}
