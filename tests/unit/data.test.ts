import { describe, expect, it } from 'vitest'
import snapshot from '@/data/processed/atlas.json'
import world from '@/data/processed/world.json'
import map from '@/data/processed/map.json'
import manifest from '@/data/manifest.json'
import { metricBin, parseExplorer, serializeExplorer } from '@/lib/data/explorer'

const known = new Set(snapshot.countries.map(({ code }) => code))
const coverage = manifest.coverage.metrics
const byCode = new Map(snapshot.countries.map((country) => [country.code, country]))

describe('published atlas snapshots', () => {
  it('uses a separate World series and bound the common coverage', () => {
    expect(snapshot.years).toEqual(Array.from({ length: 25 }, (_, i) => 2000 + i))
    expect(known.size).toBe(snapshot.countries.length)
    expect(known.has('WLD')).toBe(false)
    expect(snapshot.countries.every(({ code }) => /^[A-Z]{3}$/.test(code))).toBe(true)
    expect(world.world.values.at(-1)!.slice(0, 3)).toEqual([2774.962, 8.917, 407.34])
  })
  it('preserves nulls, zeros, and verified per-capita values', () => {
    expect(byCode.get('DEU')!.values.at(-1)![0]).toBe(0)
    expect(byCode.get('TWN')!.values.at(-1)![3]).toBeNull()
    expect(byCode.get('FRA')!.values.at(-1)![3]).toBeCloseTo(380.45e9 / 68551653, 3)
    expect(metricBin(null, [10, 50])).toBe('missing')
    expect(metricBin(0, [10, 50])).toBe('zero')
    expect(metricBin(9.99, [10, 50, 70, 90])).toBe('1')
    expect(metricBin(10, [10, 50, 70, 90])).toBe('2')
  })
  it('joins geographic aliases and retains geometry without observations', () => {
    expect(map.find(({ id }) => id === 'FRA')?.code).toBe('FRA')
    expect(map.find(({ id }) => id === 'NOR')?.code).toBe('NOR')
    expect(map.find(({ id }) => id === 'KOS')?.code).toBe('XKX')
    expect(map.some(({ code }) => code === null)).toBe(true)
    expect(map.every(({ code, path }) => path.startsWith('M') && (code === null || known.has(code)))).toBe(true)
  })
})

describe('shareable Growth URLs', () => {
  it('round trips four countries and a supported observation year', () => {
    const state = parseExplorer('?metric=share&year=2018&countries=USA,FRA,CHN,CAN,JPN,USA,WLD', coverage, known)
    expect(state).toEqual({ metric: 'share', year: 2018, countries: ['USA', 'FRA', 'CHN', 'CAN'] })
    expect(parseExplorer(serializeExplorer(state), coverage, known)).toEqual(state)
  })
  it('falls back safely for invalid parameters and preserves an intentional empty selection', () => {
    expect(parseExplorer('?metric=invalid&year=1880&countries=WLD,BAD', coverage, known))
      .toEqual({ metric: 'generation', year: 2024, countries: ['USA', 'FRA', 'CHN'] })
    expect(parseExplorer('?countries=', coverage, known).countries).toEqual([])
  })
})
