import { findAllAstroIslandProps } from '../../utils/astro.js'
import { msToWindSpeed, kelvinToCelsius } from '../../utils/conversions.js'
import type { Spot, LiveData, ForecastEntry, TideEntry } from '../../types.js'

export function parseSpotFromForecastPage(html: string): Spot | null {
  const allProps = findAllAstroIslandProps(html, 'kw')
  for (const p of allProps) {
    const spot = (p as any).spot
    if (!spot || !spot.kw) continue
    return {
      id: spot.kw as string,
      name: spot.n as string,
      country: spot.c as string,
      lat: spot.lat as number,
      lon: spot.lon as number,
    }
  }
  return null
}

export function parseLiveDataFromReportPage(html: string): LiveData | null {
  const allProps = findAllAstroIslandProps(html, 'initCC')
  for (const props of allProps) {
    const p = props as any
    if (p.isSFC === true) continue
    const cc = p.initCC
    if (!cc || cc.ws == null) continue
    const cloudFraction = cc.cl != null ? (cc.cl as number) : null
    return {
      timestamp: cc.dtl as string,
      windSpeed: msToWindSpeed(cc.ws as number),
      windGust: msToWindSpeed((cc.wg ?? cc.ws) as number),
      windDirection: Math.round(cc.wd as number),
      temperature: kelvinToCelsius(cc.at as number),
      cloudCover: cloudFraction != null ? Math.round(cloudFraction * 100) : undefined,
    }
  }
  return null
}

export function parseForecastFromForecastPage(html: string): ForecastEntry[] {
  const allProps = findAllAstroIslandProps(html, 'horizons')
  const entries: ForecastEntry[] = []

  for (const props of allProps) {
    const p = props as any
    const days: any[] = p.fcData ?? []
    for (const day of days) {
      const horizons: any[] = day.horizons ?? []
      for (const horizon of horizons) {
        const fc = horizon.fcData
        if (!fc || fc.ws == null) continue
        try {
          entries.push({
            timestamp: fc.dtl as string,
            windSpeed: msToWindSpeed(fc.ws as number),
            windGust: msToWindSpeed((fc.wg ?? fc.ws) as number),
            windDirection: Math.round(fc.wd as number),
            temperature: kelvinToCelsius(fc.at as number),
            cloudCover: fc.cl != null ? Math.round(fc.cl as number) : 0,
            precipitation: (fc.p ?? 0) as number,
          })
        } catch {
          continue
        }
      }
    }
    if (entries.length > 0) break
  }

  return entries
}

export function parseTidesFromForecastPage(html: string): TideEntry[] {
  const allProps = findAllAstroIslandProps(html, 'horizons')
  const tides: TideEntry[] = []

  for (const props of allProps) {
    const p = props as any
    const days: any[] = p.fcData ?? []
    for (const day of days) {
      const horizons: any[] = day.horizons ?? []
      for (const horizon of horizons) {
        const td = horizon.tideData
        if (!td || !td.tp) continue
        tides.push({
          timestamp: td.dtl as string,
          type: td.tp as 'high' | 'low',
          height: td.th as number,
        })
      }
    }
    if (tides.length > 0) break
  }

  return tides
}
