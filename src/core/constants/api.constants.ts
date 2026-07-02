/**
 * API Constants
 * Immutable constants for API interactions
 */

export const API_ENDPOINTS = {
  ALL_COUNTRIES: '',
  COUNTRY_BY_ALPHA2: (code: string) => `/codes.alpha_2/${code}`,
  COUNTRY_BY_ALPHA3: (code: string) => `/codes.alpha_3/${code}`,
  COUNTRIES_BY_REGION: (region: string) => `/region/${region}`,
  SEARCH_BY_NAME: (name: string) => `/names.common/${name}`,
} as const

export const API_FIELDS = 'names,codes,capitals,region,subregion,languages,currencies,population,area,flag,coat_of_arms,links,timezones,continents,borders,tlds,coordinates'

export const API_REGIONS = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'] as const

export type ApiRegion = typeof API_REGIONS[number]
