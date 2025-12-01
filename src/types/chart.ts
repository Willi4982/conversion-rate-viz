export type ChartGranularity = 'day' | 'week'
export type LineStyle = 'line' | 'smooth' | 'area'
export type ThemeMode = 'light' | 'dark'

export interface VariationInput {
  id?: number
  name: string
}

export interface RawDayRecord {
  date: string
  visits: Record<string, number>
  conversions: Record<string, number>
}

export interface RawDataset {
  variations: VariationInput[]
  data: RawDayRecord[]
}

export interface VariationMeta {
  id: string
  name: string
  color: string
}

export interface ChartPoint {
  axisLabel: string
  tooltipLabel: string
  isoDate: string
  values: Record<string, number | null>
}

export interface PreparedDataset {
  variations: VariationMeta[]
  day: ChartPoint[]
  week: ChartPoint[]
}

