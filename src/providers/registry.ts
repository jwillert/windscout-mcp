import type { Capability, WeatherProvider } from './base.js'

export class ProviderRegistry {
  private providers: WeatherProvider[]

  constructor(providers: WeatherProvider[]) {
    this.providers = providers
  }

  getProvider(capability: Capability): WeatherProvider | undefined {
    return this.providers.find(p => p.capabilities.includes(capability))
  }
}
