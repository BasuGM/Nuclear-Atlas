import { describe, expect, it } from 'vitest'
import { claimKey, numeric, percent, readCsv } from '../../scripts/ingest-schema.mjs'

describe('source validation', () => {
  it('requires the source schema and rejects malformed rows', () => {
    const source = 'Area,Year,Generation (TWh)\n"Example, the",2024,1.23\n'
    expect(readCsv(source, ['Area', 'Year', 'Generation (TWh)'])).toEqual([{ Area: 'Example, the', Year: '2024', 'Generation (TWh)': '1.23' }])
    expect(() => readCsv(source, ['Capacity (GW)'])).toThrow('Missing CSV column: Capacity (GW)')
    expect(() => readCsv('Area,Year\nExample,2024,7', ['Area', 'Year'])).toThrow()
  })
  it('preserves missing fields and rejects invalid numeric domains', () => {
    expect(numeric(' ')).toBeNull()
    expect(numeric('0')).toBe(0)
    expect(numeric('6.51', percent)).toBe(6.51)
    expect(() => numeric('101', percent)).toThrow()
    expect(() => numeric('-3')).toThrow()
    expect(() => numeric('Infinity')).toThrow()
  })
  it('rejects a duplicate entity and year key', () => {
    const seen = new Set()
    claimKey(seen, 'FRA-2024', 'nuclear observation')
    claimKey(seen, 'FRA-2023', 'nuclear observation')
    expect(() => claimKey(seen, 'FRA-2024', 'nuclear observation')).toThrow('Duplicate nuclear observation key: FRA-2024')
  })
})
