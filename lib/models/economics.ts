import { z } from 'zod'
import { hoursPerYear } from './energy'

export const economicsInputs = z.object({
  capacityMW: z.number().min(1).max(10000),
  capexPerKW: z.number().min(0).max(30000),
  constructionYears: z.number().int().min(0).max(20),
  ratePct: z.number().min(0).max(20),
  lifetimeYears: z.number().int().min(1).max(100),
  capacityFactorPct: z.number().min(0).max(100),
  fixedOM: z.number().min(0).max(1000),
  variableOM: z.number().min(0).max(300),
  fuel: z.number().min(0).max(300),
})
export type EconomicsInputs = z.infer<typeof economicsInputs>
export const defaultEconomics: EconomicsInputs = {
  capacityMW: 1000, capexPerKW: 6000, constructionYears: 6, ratePct: 7, lifetimeYears: 60,
  capacityFactorPct: 90, fixedOM: 100, variableOM: 5, fuel: 10,
}

export function recoveryFactor(rate: number, years: number) {
  if (!Number.isFinite(rate) || rate < 0 || !Number.isInteger(years) || years < 1) throw new RangeError('Invalid recovery inputs.')
  return rate === 0 ? 1 / years : rate / -Math.expm1(-years * Math.log1p(rate))
}

export function financedCapex(capexPerKW: number, rate: number, years: number) {
  if (!Number.isFinite(capexPerKW) || capexPerKW < 0 || !Number.isFinite(rate) || rate < 0 ||
    !Number.isInteger(years) || years < 0 || years > 20) throw new RangeError('Invalid construction inputs.')
  if (years === 0 || rate === 0) return capexPerKW
  let capitalized = 0
  for (let i = 0; i < years; i += 1) capitalized += (1 + rate) ** (years - i - 0.5)
  return capexPerKW / years * capitalized
}

export function levelizedCost(input: EconomicsInputs) {
  const values = economicsInputs.parse(input)
  const { capacityMW, capexPerKW, ratePct, constructionYears, lifetimeYears, capacityFactorPct, fixedOM, variableOM, fuel } = values
  const capacityKW = capacityMW * 1000
  const fullLoadHours = hoursPerYear * capacityFactorPct / 100
  const annualPerKW = fullLoadHours / 1000
  const annualMWh = fullLoadHours * capacityMW
  const financedPerKW = financedCapex(capexPerKW, ratePct / 100, constructionYears)
  const annualCapitalPerKW = financedPerKW * recoveryFactor(ratePct / 100, lifetimeYears)
  const annualUSD = (annualCapitalPerKW + fixedOM) * capacityKW + (variableOM + fuel) * annualMWh
  const components = annualPerKW === 0 ? null : {
    capital: annualCapitalPerKW / annualPerKW,
    fixed: fixedOM / annualPerKW,
    variable: variableOM,
    fuel,
  }
  return {
    annualMWh, overnightUSD: capexPerKW * capacityKW, financedUSD: financedPerKW * capacityKW, annualUSD, components,
    lcoe: components ? components.capital + components.fixed + components.variable + components.fuel : null,
  }
}
