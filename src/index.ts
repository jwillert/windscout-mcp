#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'

import { ProviderRegistry } from './providers/registry.js'
import { windfinderProvider } from './providers/windfinder/index.js'
import { openMeteoProvider } from './providers/open-meteo/index.js'

import { SearchSpotsInput, searchSpots } from './tools/search-spots.js'
import { GetLiveMeasurementsInput, getLiveMeasurements } from './tools/get-live-measurements.js'
import { GetForecastInput, getForecast } from './tools/get-forecast.js'
import { GetMarineForecastInput, getMarineForecast } from './tools/get-marine-forecast.js'
import { GetTidesInput, getTides } from './tools/get-tides.js'

const registry = new ProviderRegistry([windfinderProvider, openMeteoProvider])

const server = new McpServer({
  name: 'windscout-mcp',
  version: '1.0.0',
})

server.tool(
  'search_spots',
  'Search for a wind spot by Windfinder slug or name. Returns spot info including coordinates. Call this first to get lat/lon and spotId for other tools.',
  SearchSpotsInput.shape,
  async (input) => {
    const result = await searchSpots(registry, input)
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
  }
)

server.tool(
  'get_live_measurements',
  'Get current real-time wind measurements from a Windfinder weather station. Requires spotId from search_spots.',
  GetLiveMeasurementsInput.shape,
  async (input) => {
    const result = await getLiveMeasurements(registry, input)
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
  }
)

server.tool(
  'get_forecast',
  'Get hourly wind and weather forecast for up to 16 days. Uses Open-Meteo. Wind speed provided in kn, km/h, and m/s.',
  GetForecastInput.shape,
  async (input) => {
    const result = await getForecast(registry, input)
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
  }
)

server.tool(
  'get_marine_forecast',
  'Get hourly wave and swell forecast for up to 7 days. Uses Open-Meteo Marine API. Includes wave height (m), period (s), and direction.',
  GetMarineForecastInput.shape,
  async (input) => {
    const result = await getMarineForecast(registry, input)
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
  }
)

server.tool(
  'get_tides',
  'Get high/low tide times and heights for a coastal Windfinder spot. Requires spotId from search_spots. Returns empty for inland spots.',
  GetTidesInput.shape,
  async (input) => {
    const result = await getTides(registry, input)
    return { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] }
  }
)

const transport = new StdioServerTransport()
await server.connect(transport)
