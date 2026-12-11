import { describe, expect, it } from 'vitest'
import { defaultEnergy, energyBalance } from '@/lib/models/energy'
import { defaultEconomics, financedCapex, levelizedCost, recoveryFactor } from '@/lib/models/economics'
import { annualGeneration, matchGeneration } from '@/lib/models/comparison'

describe('energy balance', () => {
  it('conserves rated power and converts correctly at the shared default', () => {
    const result = energyBalance(defaultEnergy)
    expect(result.netMW).toBe(990)
    expect(result.heatRejectedMW).toBe(2010)
    expect(result.netMW + result.heatRejectedMW).toBe(result.thermalMW)
    expect(result.fullLoadHours).toBe(7884)
    expect(result.annualTWh).toBeCloseTo(7.80516, 8)
  })
  it('separates extreme annual utilization from rated output', () => {
    expect(energyBalance({ ...defaultEnergy, capacityFactorPct: 0 })).toMatchObject({ netMW: 990, fullLoadHours: 0, annualTWh: 0 })
    expect(energyBalance({ thermalMW: 5000, efficiencyPct: 45, capacityFactorPct: 100 }))
      .toMatchObject({ netMW: 2250, heatRejectedMW: 2750, fullLoadHours: 8760, annualTWh: 19.71 })
    expect(energyBalance({ thermalMW: 300, efficiencyPct: 25, capacityFactorPct: 0 }).netMW).toBe(75)
  })
  it('rejects invalid efficiency, nonfinite thermal power, and negative utilization', () => {
    expect(() => energyBalance({ ...defaultEnergy, efficiencyPct: 99 })).toThrow()
    expect(() => energyBalance({ ...defaultEnergy, thermalMW: Infinity })).toThrow()
    expect(() => energyBalance({ ...defaultEnergy, capacityFactorPct: -1 })).toThrow()
  })
})

describe('construction and LCOE', () => {
  it('implements zero rates, near-zero rates, and a zero-year build', () => {
    expect(recoveryFactor(0, 60)).toBeCloseTo(1 / 60, 12)
    expect(recoveryFactor(1e-16, 60)).toBeCloseTo(1 / 60, 12)
    expect(financedCapex(6000, 0, 6)).toBe(6000)
    expect(financedCapex(6000, .07, 0)).toBe(6000)
    expect(financedCapex(6000, .07, 1)).toBeCloseTo(6000 * Math.sqrt(1.07))
  })
  it('sums the operating components and reconciles annual cost', () => {
    const result = levelizedCost(defaultEconomics)
    expect(result.annualMWh).toBe(7_884_000)
    expect(result.overnightUSD).toBe(6_000_000_000)
    expect(result.lcoe).toBeCloseTo(Object.values(result.components!).reduce((sum, amount) => sum + amount, 0))
    expect(result.annualUSD / result.annualMWh).toBeCloseTo(result.lcoe!)
    expect(levelizedCost({ ...defaultEconomics, constructionYears: 10 }).lcoe!).toBeGreaterThan(result.lcoe!)
  })
  it('guards zero energy and invalid values', () => {
    expect(levelizedCost({ ...defaultEconomics, capacityFactorPct: 0 })).toMatchObject({ annualMWh: 0, lcoe: null, components: null })
    expect(() => levelizedCost({ ...defaultEconomics, ratePct: NaN })).toThrow()
    expect(() => levelizedCost({ ...defaultEconomics, constructionYears: 2.5 })).toThrow()
    expect(() => levelizedCost({ ...defaultEconomics, lifetimeYears: 0 })).toThrow()
  })
})

describe('generation comparison', () => {
  it('converts 1 GW at 90% into annual energy and full-load hours', () => {
    expect(annualGeneration(1, 90)).toEqual({ fullLoadHours: 7884, annualTWh: 7.884 })
    expect(matchGeneration(7.884, 90)).toEqual({ kind: 'capacity', capacityGW: 1 })
    expect(matchGeneration(7.884, 45)).toEqual({ kind: 'capacity', capacityGW: 2 })
  })
  it('handles zero output, impossible, and nonunique cases', () => {
    expect(annualGeneration(10, 0)).toEqual({ fullLoadHours: 0, annualTWh: 0 })
    expect(matchGeneration(1, 0)).toEqual({ kind: 'unavailable' })
    expect(matchGeneration(0, 0)).toEqual({ kind: 'indeterminate' })
    expect(matchGeneration(0, 30)).toEqual({ kind: 'capacity', capacityGW: 0 })
    expect(() => annualGeneration(.1, 70)).toThrow()
    expect(() => matchGeneration(-1, 70)).toThrow()
  })
})
