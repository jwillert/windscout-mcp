import { z } from 'zod'
import type { ProviderRegistry } from '../providers/registry.js'
import type { ToolResult, TideEntry } from '../types.js'

export const GetTidesInput = z.object({
  spotId: z.string().min(1).describe('Windfinder spot slug, e.g. "langeoog". Obtain from search_spots. Tides are only available for coastal spots.'),
  days: z.number().int().min(1).max(7).default(3).describe('Number of days (default: 3)'),
})

export async function getTides(
  registry: ProviderRegistry,
  input: z.infer<typeof GetTidesInput>
): Promise<ToolResult<TideEntry[]>> {
  const provider = registry.getProvider('tides')
  if (!provider?.getTides) {
    return { data: null, source: 'none', retrievedAt: new Date().toISOString(), error: 'No provider supports tides' }
  }
  try {
    const data = await provider.getTides(input.spotId, input.days)
    if (data.length === 0) {
      return { data: [], source: provider.name, retrievedAt: new Date().toISOString(), error: 'No tide data for this spot. Tides are only available for coastal locations.' }
    }
    return { data, source: provider.name, retrievedAt: new Date().toISOString() }
  } catch (e) {
    return { data: null, source: provider.name, retrievedAt: new Date().toISOString(), error: String(e) }
  }
}
