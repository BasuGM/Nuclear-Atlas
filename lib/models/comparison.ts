import { z } from 'zod'
import { hoursPerYear } from './energy'

export const technologies = [
  { key: 'nuclear', name: 'Nuclear', factor: 90, tone: 'violet' },
  { key: 'solar', name: 'Solar PV', factor: 22, tone: 'orange' },
  { key: 'onshore', name: 'Onshore wind', factor: 35, tone: 'teal' },
  { key: 'offshore', name: 'Offshore wind', factor: 45, tone: 'blue' },
  { key: 'gas', name: 'Combined-cycle gas', factor: 60, tone: 'neutral' },
] as const

export type Technology = typeof technologies[number]['key']
export type Factors = Record<Technology, number>
export const defaultFactors: Factors = { nuclear: 90, solar: 22, onshore: 35, offshore: 45, gas: 60 }
const factorSchema = z.number().min(0).max(100)
const capacitySchema = z.number().min(0.5).max(10)

export function annualGeneration(capacityGW: number, factorPct: number) {
  const capacity = capacitySchema.parse(capacityGW)
  const factor = factorSchema.parse(factorPct)
  const fullLoadHours = hoursPerYear * factor / 100
  return { fullLoadHours, annualTWh: capacity * fullLoadHours / 1000 }
}

export function matchGeneration(targetTWh: number, factorPct: number) {
  const target = z.number().min(0).parse(targetTWh)
  const factor = factorSchema.parse(factorPct)
  if (factor === 0) return { kind: target === 0 ? 'indeterminate' : 'unavailable' } as const
  return { kind: 'capacity', capacityGW: target / (hoursPerYear * factor / 100 / 1000) } as const
}
