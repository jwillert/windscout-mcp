import { z } from 'zod'
import type { ProviderRegistry } from '../providers/registry.js'
import type { ToolResult, Spot } from '../types.js'

export const SearchSpotsInput = z.object({
  query: z.string().min(1).describe('Windfinder spot slug or name, e.g. "tarifa" or "sylt"'),
})

export async function searchSpots(
  registry: ProviderRegistry,
  input: z.infer<typeof SearchSpotsInput>
): Promise<ToolResult<Spot[]>> {
  const provider = registry.getProvider('search_spots')
  if (!provider?.searchSpots) {
    return { data: null, source: 'none', retrievedAt: new Date().toISOString(), error: 'No provider supports search_spots' }
  }
  try {
    const data = await provider.searchSpots(input.query)
    return { data, source: provider.name, retrievedAt: new Date().toISOString() }
  } catch (e) {
    return { data: null, source: provider.name, retrievedAt: new Date().toISOString(), error: String(e) }
  }
}
