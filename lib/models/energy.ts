import { z } from 'zod'

export const hoursPerYear = 8760
export const energyInputs = z.object({
  thermalMW: z.number().min(300).max(5000),
  efficiencyPct: z.number().min(25).max(45),
  capacityFactorPct: z.number().min(0).max(100),
})
export type EnergyInputs = z.infer<typeof energyInputs>
export const defaultEnergy: EnergyInputs = { thermalMW: 3000, efficiencyPct: 33, capacityFactorPct: 90 }

export function energyBalance(input: EnergyInputs) {
  const { thermalMW, efficiencyPct, capacityFactorPct } = energyInputs.parse(input)
  const netMW = thermalMW * efficiencyPct / 100
  const heatRejectedMW = thermalMW - netMW
  const fullLoadHours = hoursPerYear * capacityFactorPct / 100
  return { thermalMW, netMW, heatRejectedMW, fullLoadHours, annualTWh: netMW * fullLoadHours / 1_000_000 }
}
