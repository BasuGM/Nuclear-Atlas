import Papa from 'papaparse'
import { z } from 'zod'

export const nonnegative = z.number().min(0)
export const percent = nonnegative.max(100)

export function readCsv(text, required) {
  const result = Papa.parse(text, { header: true, skipEmptyLines: 'greedy' })
  if (result.errors.length) throw new Error(JSON.stringify(result.errors.slice(0, 3)))
  for (const key of required) {
    if (!result.meta.fields.includes(key)) throw new Error(`Missing CSV column: ${key}`)
  }
  return result.data
}

export function numeric(raw, schema = nonnegative) {
  const clean = raw.trim()
  if (clean === '') return null
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(clean)) throw new Error(`Invalid scalar: ${clean}`)
  return schema.parse(Number(clean))
}

export function claimKey(seen, key, series) {
  if (seen.has(key)) throw new Error(`Duplicate ${series} key: ${key}`)
  seen.add(key)
}
