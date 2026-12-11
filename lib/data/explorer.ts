import { z } from 'zod'

export const metrics = [
  { id: 'generation', label: 'Nuclear generation', unit: 'TWh', index: 0, breaks: [10, 50, 150, 400] },
  { id: 'share', label: 'Share of electricity generated', unit: '%', index: 1, breaks: [2, 10, 25, 50] },
  { id: 'capacity', label: 'Installed electrical capacity', unit: 'GW', index: 2, breaks: [1, 5, 15, 50] },
  { id: 'perCapita', label: 'Generation per person', unit: 'kWh/person', index: 3, breaks: [100, 500, 2000, 5000] },
] as const
export type Metric = typeof metrics[number]['id']
export type ExplorerState = { metric: Metric; year: number; countries: string[] }
export type Coverage = Record<Metric, { first: number; last: number; count: number }>

const metricSchema = z.enum(['generation', 'share', 'capacity', 'perCapita'])
const countrySchema = z.string().regex(/^[A-Z]{3}$/)
export const maxCountries = 4
export const defaultCountries = ['USA', 'FRA', 'CHN']

export function parseExplorer(search: string, coverage: Coverage, known: ReadonlySet<string>): ExplorerState {
  const params = new URLSearchParams(search)
  const metric = metricSchema.safeParse(params.get('metric')).data ?? 'generation'
  const { first, last } = coverage[metric]
  const rawYear = params.get('year') ?? ''
  const candidate = /^\d{4}$/.test(rawYear) ? Number(rawYear) : last
  const year = candidate >= first && candidate <= last ? candidate : last
  const defaults = defaultCountries.filter((code) => known.has(code))
  const raw = params.get('countries')
  if (raw === null) return { metric, year, countries: defaults }
  if (raw === '') return { metric, year, countries: [] }
  const countries = [...new Set(raw.split(',').filter((code) => countrySchema.safeParse(code).success && known.has(code)))].slice(0, maxCountries)
  return { metric, year, countries: countries.length ? countries : defaults }
}

export function serializeExplorer(state: ExplorerState) {
  return new URLSearchParams({ metric: state.metric, year: String(state.year), countries: state.countries.join(',') }).toString()
}

export function metricBin(value: number | null, breaks: readonly number[]) {
  if (value === null) return 'missing'
  if (value === 0) return 'zero'
  const index = breaks.findIndex((boundary) => value < boundary)
  return index < 0 ? '5' : String(index + 1)
}
