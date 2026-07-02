import { httpClient } from './http-client'
import { API_ENDPOINTS, API_FIELDS, API_REGIONS } from '@/core/constants/api.constants'
import type { Country } from '@/core/types'

// ==================== V5 -> Country ADAPTER ====================
// La API v5 devuelve un shape distinto y todo envuelto en data.objects.
// Este mapper traduce cada objeto v5 al Country que ya consume la app,
// para no tener que tocar componentes ni el tipo Country.
function mapV5ToCountry(raw: any): Country {
  return {
    name: {
      common: raw.names?.common ?? '',
      official: raw.names?.official ?? raw.names?.common ?? '',
      nativeName: raw.names?.native,
    },
    cca2: raw.codes?.alpha_2 ?? '',
    cca3: raw.codes?.alpha_3 ?? '',
    capital: (raw.capitals ?? []).map((c: any) => c.name).filter(Boolean),
    region: raw.region ?? '',
    subregion: raw.subregion,
    languages: Array.isArray(raw.languages)
      ? Object.fromEntries(raw.languages.map((l: any) => [l.bcp47 ?? l.name, l.name]))
      : raw.languages,
    currencies: Array.isArray(raw.currencies)
      ? Object.fromEntries(raw.currencies.map((c: any) => [c.code, { name: c.name, symbol: c.symbol }]))
      : raw.currencies,
    population: raw.population ?? 0,
    area: raw.area?.kilometers ?? (typeof raw.area === 'number' ? raw.area : 0),
    flags: {
      png: raw.flag?.url_png ?? '',
      svg: raw.flag?.url_svg ?? '',
      alt: raw.flag?.description ?? raw.flag?.emoji ?? '',
    },
    coatOfArms: raw.coat_of_arms
      ? {
          png: raw.coat_of_arms.url_png ?? raw.coat_of_arms.png,
          svg: raw.coat_of_arms.url_svg ?? raw.coat_of_arms.svg,
        }
      : undefined,
    maps: {
      googleMaps:
        raw.links?.google_maps ??
        `https://www.google.com/maps/search/?api=1&query=${raw.coordinates?.lat ?? ''},${raw.coordinates?.lng ?? ''}`,
      openStreetMaps:
        raw.links?.open_street_maps ??
        `https://www.openstreetmap.org/?mlat=${raw.coordinates?.lat ?? ''}&mlon=${raw.coordinates?.lng ?? ''}`,
    },
    timezones: raw.timezones,
    continents: raw.continents,
    borders: raw.borders,
    tld: raw.tlds,
    latlng: raw.coordinates ? [raw.coordinates.lat, raw.coordinates.lng] : undefined,
    translations: raw.names?.translations ?? undefined,
  }
}

// Todas las respuestas de v5 vienen como { data: { objects: [...] } }
function unwrap(response: any): any[] {
  return response?.data?.objects ?? []
}

/**
 * Countries API Service
 * Uses the generic HTTP client for all requests
 */
export const countriesApi = {
  async getAllCountries(): Promise<Country[]> {
    const promises = API_REGIONS.map(region =>
      httpClient.get<any>(API_ENDPOINTS.COUNTRIES_BY_REGION(region), {
        params: { response_fields: API_FIELDS, limit: 100 },
        cacheKey: `region-${region}`,
      })
    )

    const responses = await Promise.all(promises)
    return responses.flatMap(r => unwrap(r).map(mapV5ToCountry))
  },

  async getCountryByCode(code: string): Promise<Country> {
    const cleanCode = code.trim().toUpperCase()
    const endpoint = cleanCode.length === 2
      ? API_ENDPOINTS.COUNTRY_BY_ALPHA2(cleanCode)
      : API_ENDPOINTS.COUNTRY_BY_ALPHA3(cleanCode)

    const response = await httpClient.get<any>(endpoint, {
      params: { response_fields: API_FIELDS },
      cacheKey: `country-${code}`,
    })
    const objects = unwrap(response)
    return mapV5ToCountry(objects[0])
  },

  async getCountriesByRegion(region: string): Promise<Country[]> {
    const response = await httpClient.get<any>(API_ENDPOINTS.COUNTRIES_BY_REGION(region), {
      params: { response_fields: API_FIELDS, limit: 100 },
      cacheKey: `region-${region}`,
    })
    return unwrap(response).map(mapV5ToCountry)
  },

  async searchCountries(name: string): Promise<Country[]> {
    const response = await httpClient.get<any>(API_ENDPOINTS.SEARCH_BY_NAME(name), {
      params: { response_fields: API_FIELDS, limit: 100 },
      cacheKey: `search-${name}`,
      useCache: false,
      retryAttempts: 2,
    })
    return unwrap(response).map(mapV5ToCountry)
  },

  clearCache(): void {
    httpClient.clearCache()
  },
  cancelAllRequests(): void {
    httpClient.cancelAllRequests()
  },
  isCached(key: string): boolean {
    return httpClient.isCached(key)
  },
  getCacheStats() {
    return httpClient.getCacheStats()
  },
  getAbortStats() {
    return httpClient.getAbortStats()
  },
}

export default httpClient.getAxiosInstance()