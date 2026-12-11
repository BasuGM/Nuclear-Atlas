import { createHash } from 'node:crypto'
import { readFile, mkdir, writeFile, rename } from 'node:fs/promises'
import { resolve } from 'node:path'
import { geoArea, geoEqualEarth, geoPath } from 'd3-geo'
import { unzipSync, strFromU8 } from 'fflate'
import Papa from 'papaparse'
import { z } from 'zod'
import { claimKey, nonnegative, numeric, percent, readCsv } from './ingest-schema.mjs'

const firstYear = 2000
const lastYear = 2024
const nullRow = [null, null, null, null]
const repository = new URL('../', import.meta.url)
const args = process.argv.slice(2)
const fromIndex = args.indexOf('--from')
const from = fromIndex < 0 ? undefined : args[fromIndex + 1]
if (fromIndex >= 0 && (args.length !== 2 || !from)) throw new Error('Use --from <snapshot-directory>.')
if (fromIndex < 0 && args.length) throw new Error('Unknown argument. Use --from <snapshot-directory> or no arguments.')
const version = [
  {
    id: 'ember',
    name: 'Yearly Electricity Data · Global',
    publisher: 'Ember',
    page: 'https://ember-energy.org/data/yearly-electricity-data/',
    download: 'https://files.ember-energy.org/public-downloads/generation/outputs/release_generation_yearly_global.csv',
    methodology: 'https://files.ember-energy.org/public-downloads/ember_electricity_data_methodology.pdf',
    file: 'ember-generation.csv',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    upstream: 'Multi-country and national statistical agencies, including EIA, Eurostat, the Energy Institute and Ember’s country-specific sources.',
    transform: 'Filter Nuclear rows and retain generation, electricity share and installed capacity. Keep the published World aggregate and exclude other regional rows. Use 2000–2024 as the common window. World generation and share are publisher estimates for 2024. The snapshot does not identify 2025 estimated annual rows individually, so 2025 is excluded.',
    knownSha: '130295933e12e7918c64a998b71aef07e7c139d470b1c0f520a937a1767b3f81',
    version: 'December 2026 yearly electricity release',
  },
  {
    id: 'population',
    name: 'Population, total (SP.POP.TOTL)',
    publisher: 'World Bank · World Development Indicators',
    page: 'https://data.worldbank.org/indicator/SP.POP.TOTL',
    download: 'https://api.worldbank.org/v2/en/indicator/SP.POP.TOTL?downloadformat=csv',
    file: 'world-bank-population.zip',
    license: 'CC BY 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
    upstream: 'United Nations Population Division, Eurostat and national statistical offices.',
    transform: 'Join midyear population to Ember by code and calendar year. Multiply TWh by one billion and divide by positive population. Round to 0.001 kWh per person. Missing population leaves a gap.',
    knownSha: '3a11f7a63f61937ea2488dfe08f163bb597fb63b71bb1156a3bccb4b11dbb9d3',
    version: 'WDI · November 2026 snapshot',
  },
  {
    id: 'geography',
    name: '1:110m Admin 0 Countries',
    publisher: 'Natural Earth',
    page: 'https://www.naturalearthdata.com/downloads/110m-cultural-vectors/',
    download: 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_admin_0_countries.geojson',
    file: 'natural-earth.geojson',
    license: 'Public domain',
    licenseUrl: 'https://www.naturalearthdata.com/about/terms-of-use/',
    upstream: 'Natural Earth 1:110m Admin 0 Countries.',
    transform: 'Project boundaries to Equal Earth and omit Antarctica. Preserve source outlines. Resolve France, Norway, and Kosovo through documented source codes. Locations too small for these outlines remain available in search when present in the data.',
    knownSha: '6866c877d39cba9c357620878839b336d569f8c662d3cfab4cb1dbe2d39c977f',
    version: 'v5.1.2',
  },
]

async function readSource(source) {
  let bytes
  if (from) {
    bytes = await readFile(resolve(from, source.file))
  } else {
    const response = await fetch(source.download, { signal: AbortSignal.timeout(90000) })
    if (!response.ok) throw new Error(`${response.status} downloading ${source.id}`)
    bytes = Buffer.from(await response.arrayBuffer())
  }
  const sha256 = createHash('sha256').update(bytes).digest('hex')
  const pinned = source.knownSha === sha256
  const { knownSha, ...metadata } = source
  if (from && !pinned) throw new Error(`Unrecognized local snapshot for ${source.id}. Expected ${knownSha}, got ${sha256}.`)
  return {
    bytes,
    metadata: {
      ...metadata,
      sha256,
      version: pinned || source.id === 'geography' ? source.version : 'Snapshot identified by SHA-256',
      retrieved: pinned ? '2026-12-11' : new Date().toISOString().slice(0, 10),
    },
  }
}

const yearSchema = z.number().int().min(1900).max(2100)
const isoSchema = z.string().regex(/^[A-Z]{3}$/)

const [ember, population, geography] = await Promise.all(version.map(readSource))
const archive = unzipSync(population.bytes)
const populationFile = Object.keys(archive).find((file) => file.startsWith('API_SP.POP.TOTL') && file.endsWith('.csv'))
if (!populationFile) throw new Error('World Bank population CSV is missing.')
const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => firstYear + index)
const populationLines = strFromU8(archive[populationFile]).split(/\r?\n/)
const populationHeader = populationLines.findIndex((line) => line.includes('Country Code') && line.includes('Indicator Code'))
if (populationHeader < 0) throw new Error('World Bank population CSV header is missing.')
const populationRows = readCsv(populationLines.slice(populationHeader).join('\n'), ['Country Code', 'Indicator Code', ...years.map(String)])
const populationByCode = new Map()
const seenPopulation = new Set()
for (const row of populationRows) {
  if (row['Indicator Code'] !== 'SP.POP.TOTL') throw new Error('Unexpected World Bank series.')
  const code = isoSchema.parse(row['Country Code'])
  claimKey(seenPopulation, code, 'population')
  populationByCode.set(code, years.map((year) => numeric(row[year], z.number().int().positive())))
}

const measurementHeaders = ['Generation (TWh)', 'Share of generation (%)', 'Capacity (GW)']
const emberRows = readCsv(ember.bytes.toString('utf8'), [
  'Area', 'ISO 3 code', 'Year', 'Area type', 'Electricity source', 'Is aggregated source', ...measurementHeaders,
])
const records = new Map()
const seen = new Set()
const labels = {
  CZE: 'Czechia',
  CYP: 'Cyprus',
  GBR: 'United Kingdom',
  IRN: 'Iran',
  KOR: 'South Korea',
  RUS: 'Russia',
  TWN: 'Taiwan',
  USA: 'United States',
}
for (const row of emberRows) {
  if (row['Electricity source'] !== 'Nuclear') continue
  if (row['Is aggregated source'].toLowerCase() !== 'false') throw new Error('Unexpected aggregate fuel row.')
  const year = yearSchema.parse(Number(row.Year))
  if (year < firstYear || year > lastYear) continue
  const world = row.Area === 'World' && row['Area type'] === 'Region'
  if (!world && row['Area type'] === 'Region') continue
  if (!world && row['Area type'] !== 'Country or economy') throw new Error(`Unknown geography type: ${row['Area type']}`)
  const code = world ? 'WLD' : isoSchema.parse(row['ISO 3 code'])
  if (!world && code === 'WLD') throw new Error('World code used for a country.')
  const key = `${code}-${year}`
  claimKey(seen, key, 'nuclear observation')
  const [generation, share, capacity] = measurementHeaders.map((field, index) => numeric(row[field], index === 1 ? percent : nonnegative))
  const offset = year - firstYear
  const people = populationByCode.get(code)?.[offset]
  const perPerson = generation === null || !people ? null : Math.round(generation * 1e12 / people) / 1000
  const name = labels[code] ?? row.Area.trim()
  if (!name) throw new Error(`Missing name: ${code}`)
  const record = records.get(code) ?? { code, name, values: years.map(() => nullRow) }
  if (record.name !== name) throw new Error(`Conflicting names: ${code}`)
  record.values[offset] = [generation, share, capacity, perPerson]
  records.set(code, record)
}
const world = records.get('WLD')
if (!world || world.values.some((row) => row.slice(0, 3).includes(null))) throw new Error('Incomplete World time series.')
const countries = [...records.values()].filter((entry) => entry.code !== 'WLD').sort((a, b) => a.name.localeCompare(b.name, 'en'))
if (countries.length < 150) throw new Error('Unexpectedly limited country coverage.')
const countryCodes = new Set(countries.map((entry) => entry.code))

const geographicData = JSON.parse(geography.bytes.toString('utf8'))
if (geographicData.type !== 'FeatureCollection') throw new Error('Expected Natural Earth FeatureCollection.')
const features = geographicData.features.filter((feature) => feature.properties.ADM0_A3 !== 'ATA')
for (const feature of features) {
  const { geometry } = feature
  if (!['Polygon', 'MultiPolygon'].includes(geometry.type)) throw new Error('Unexpected map geometry.')
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
  for (const coordinates of polygons) {
    if (geoArea({ type: 'Polygon', coordinates }) > 2 * Math.PI) {
      for (const ring of coordinates) ring.reverse()
    }
  }
}
const projection = geoEqualEarth().fitExtent([[12, 10], [888, 393]], { type: 'FeatureCollection', features })
const draw = geoPath(projection).digits(1)
const map = features.map((feature) => {
  const { ISO_A3, ISO_A3_EH, ADM0_A3, ADMIN } = feature.properties
  const code = [ISO_A3, ISO_A3_EH, ADM0_A3 === 'KOS' ? 'XKX' : ADM0_A3].find((value) => countryCodes.has(value)) ?? null
  return { id: ADM0_A3, name: code ? records.get(code).name : ADMIN, code, path: draw(feature) }
})
const joined = new Set(map.flatMap(({ code }) => code ? [code] : []))
if (map.length < 170 || joined.size < 150 || ['FRA', 'NOR', 'USA', 'CHN', 'IND'].some((code) => !joined.has(code))) {
  throw new Error(`Unexpected map join coverage: ${joined.size} geographies`)
}

const names = ['generation', 'share', 'capacity', 'perCapita']
const coverage = Object.fromEntries(names.map((metric, index) => {
  const nonempty = years.filter((_, offset) => countries.some((country) => country.values[offset][index] !== null))
  return [metric, { first: nonempty[0], last: nonempty.at(-1), count: countries.filter((entry) => entry.values.at(-1)[index] !== null).length }]
}))
const manifest = {
  sources: [ember.metadata, population.metadata, geography.metadata],
  coverage: { firstYear, lastYear, countries: countries.length, mapFeatures: map.length, joined: joined.size, metrics: coverage },
  basis: { generation: 'TWh, Ember published generation (generally gross)', share: 'Percent of generation, excluding net imports',
    capacity: 'GW, Ember published installed nameplate capacity', perCapita: 'kWh/person, derived from Ember and World Bank' },
  missing: 'Blank input fields and absent observations become null. Source zeros are preserved. The World aggregate is never a sum of mapped areas.',
}
const rows = [world, ...countries].flatMap(({ code, name, values }) => values.flatMap((row, i) => (
  row.some((value) => value !== null) ? [[code, name, firstYear + i, code === 'WLD' ? 'world' : 'country', ...row]] : []
)))
const csv = Papa.unparse([['code', 'geography', 'year', 'scope', 'generation_twh', 'share_pct', 'installed_capacity_gw', 'generation_kwh_per_person'], ...rows])
const output = {
  'data/manifest.json': JSON.stringify(manifest, null, 2) + '\n',
  'data/processed/world.json': JSON.stringify({ years, world }) + '\n',
  'data/processed/atlas.json': JSON.stringify({ years, countries }) + '\n',
  'data/processed/map.json': JSON.stringify(map) + '\n',
  'public/data/nuclear-electricity.csv': csv + '\n',
  'public/data/nuclear-metadata.json': JSON.stringify(manifest, null, 2) + '\n',
}
for (const [file, contents] of Object.entries(output)) {
  const target = new URL(file, repository)
  await mkdir(new URL('./', target), { recursive: true })
  const temporary = new URL(file + '.tmp', repository)
  await writeFile(temporary, contents)
  await rename(temporary, target)
}
console.log(`${rows.length} annual rows, ${countries.length} countries and economies, ${joined.size} mapped joins.`)
