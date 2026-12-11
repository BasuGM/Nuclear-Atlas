export type Measurement = number | null
export type Observation = [Measurement, Measurement, Measurement, Measurement]
export type Geography = { code: string; name: string; values: Observation[] }
export type AtlasSnapshot = { years: number[]; countries: Geography[] }
export type WorldSnapshot = { years: number[]; world: Geography }
export type MapFeature = { id: string; name: string; code: string | null; path: string }
