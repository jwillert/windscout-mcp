type AstroTagged = [0, unknown] | [1, AstroTagged[]] | [0]

export function astroDeserialize(val: unknown): unknown {
  if (!Array.isArray(val)) return val
  if (val.length === 0 || val.length > 2) return val
  if (val.length === 1) return null  // [0] means null/undefined
  const [type, data] = val as [number, unknown]
  if (type === 1) {
    return (data as unknown[]).map(astroDeserialize)
  }
  if (data !== null && typeof data === 'object' && !Array.isArray(data)) {
    return Object.fromEntries(
      Object.entries(data as Record<string, unknown>).map(([k, v]) => [
        k,
        astroDeserialize(v),
      ])
    )
  }
  return data
}

export function findAstroIslandProps(
  html: string,
  containsKey: string
): Record<string, unknown> | null {
  const pattern = /<astro-island[^>]+props="([^"]+)"[^>]*>/g
  let match: RegExpExecArray | null
  while ((match = pattern.exec(html)) !== null) {
    const raw = match[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    if (!raw.includes(`"${containsKey}"`)) continue
    try {
      const parsed = JSON.parse(raw)
      return astroDeserialize([0, parsed]) as Record<string, unknown>
    } catch {
      continue
    }
  }
  return null
}

export function findAllAstroIslandProps(
  html: string,
  containsKey: string
): Record<string, unknown>[] {
  const results: Record<string, unknown>[] = []
  const pattern = /<astro-island[^>]+props="([^"]+)"[^>]*>/g
  let match: RegExpExecArray | null
  while ((match = pattern.exec(html)) !== null) {
    const raw = match[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')
    if (!raw.includes(`"${containsKey}"`)) continue
    try {
      const parsed = JSON.parse(raw)
      results.push(astroDeserialize([0, parsed]) as Record<string, unknown>)
    } catch {
      continue
    }
  }
  return results
}
