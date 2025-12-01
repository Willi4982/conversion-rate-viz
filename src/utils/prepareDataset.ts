import rawData from '../data/rawData.json'
import type {
  ChartPoint,
  PreparedDataset,
  RawDataset,
  VariationMeta,
  VariationInput,
} from '../types/chart'

const NAMED_COLORS: Record<string, string> = {
  Original: '#8c8f9d',
  'Variation A': '#5c7cfa',
  'Variation B': '#f97316',
  'Variation C': '#c084fc',
  'Variation D': '#10b981',
}

const FALLBACK_COLORS = ['#0ea5e9', '#facc15', '#34d399', '#fb7185']

const dayAxisFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
})

const tooltipDayFormatter = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

const weekRangeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
})

interface WeekBucket {
  key: string
  label: string
  startDate: Date
  endDate: Date
  visits: Record<string, number>
  conversions: Record<string, number>
}

export const preparedDataset = prepareDataset(rawData as RawDataset)

export function prepareDataset(raw: RawDataset): PreparedDataset {
  const variations = raw.variations.map((variation, index) =>
    createVariationMeta(variation, index),
  )
  const sortedRecords = [...raw.data].sort((a, b) =>
    a.date.localeCompare(b.date),
  )

  const dayPoints = sortedRecords.map((record) =>
    createDayPoint(record, variations),
  )
  const weekPoints = buildWeeklyPoints(sortedRecords, variations)

  return {
    variations,
    day: dayPoints,
    week: weekPoints,
  }
}

function createVariationMeta(
  variation: VariationInput,
  index: number,
): VariationMeta {
  const id = variation.id ? String(variation.id) : '0'
  const color =
    NAMED_COLORS[variation.name] ?? FALLBACK_COLORS[index % FALLBACK_COLORS.length]

  return {
    id,
    name: variation.name,
    color,
  }
}

function createDayPoint(
  record: RawDataset['data'][number],
  variations: VariationMeta[],
): ChartPoint {
  const date = new Date(record.date)
  const point: ChartPoint = {
    axisLabel: dayAxisFormatter.format(date),
    tooltipLabel: tooltipDayFormatter.format(date),
    isoDate: date.toISOString(),
    values: {},
  }

  variations.forEach((variation) => {
    point.values[variation.id] = calculateRate(record, variation.id)
  })

  return point
}

function buildWeeklyPoints(
  records: RawDataset['data'],
  variations: VariationMeta[],
): ChartPoint[] {
  const buckets: WeekBucket[] = []
  let currentBucket: WeekBucket | null = null

  records.forEach((record) => {
    const date = new Date(record.date)
    const { key, weekNumber } = getIsoWeekInfo(date)

    if (!currentBucket || currentBucket.key !== key) {
      if (currentBucket) {
        buckets.push(currentBucket)
      }

      currentBucket = {
        key,
        label: `Week ${weekNumber.toString().padStart(2, '0')}`,
        startDate: date,
        endDate: date,
        visits: {},
        conversions: {},
      }
    } else {
      currentBucket.endDate = date
    }

    accumulateTotals(currentBucket, record)
  })

  if (currentBucket) {
    buckets.push(currentBucket)
  }

  return buckets.map((bucket) => {
    const point: ChartPoint = {
      axisLabel: bucket.label,
      tooltipLabel: buildWeekLabel(bucket),
      isoDate: bucket.startDate.toISOString(),
      values: {},
    }

    variations.forEach((variation) => {
      const visits = bucket.visits[variation.id] ?? 0
      const conversions = bucket.conversions[variation.id] ?? 0
      point.values[variation.id] =
        visits > 0 ? Number(((conversions / visits) * 100).toFixed(2)) : null
    })

    return point
  })
}

function buildWeekLabel(bucket: WeekBucket): string {
  const start = weekRangeFormatter.format(bucket.startDate)
  const end = weekRangeFormatter.format(bucket.endDate)
  return `${bucket.label} | ${start} - ${end}`
}

function accumulateTotals(bucket: WeekBucket, record: RawDataset['data'][number]) {
  Object.entries(record.visits).forEach(([variationId, visits]) => {
    bucket.visits[variationId] = (bucket.visits[variationId] ?? 0) + visits
  })

  Object.entries(record.conversions).forEach(([variationId, conversions]) => {
    bucket.conversions[variationId] =
      (bucket.conversions[variationId] ?? 0) + conversions
  })
}

function calculateRate(
  record: RawDataset['data'][number],
  variationId: string,
): number | null {
  const visits = record.visits[variationId] ?? 0
  const conversions = record.conversions[variationId] ?? 0

  if (visits === 0) {
    return null
  }

  return Number(((conversions / visits) * 100).toFixed(2))
}

function getIsoWeekInfo(date: Date): { key: string; weekNumber: number } {
  const normalized = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const day = normalized.getUTCDay() || 7
  normalized.setUTCDate(normalized.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(normalized.getUTCFullYear(), 0, 1))
  const weekNumber = Math.ceil(((normalized.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
  const key = `${normalized.getUTCFullYear()}-W${weekNumber.toString().padStart(2, '0')}`
  return { key, weekNumber }
}

