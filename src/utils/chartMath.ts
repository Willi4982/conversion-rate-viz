import type { ChartPoint } from '../types/chart'

export function computeYDomain(
  data: ChartPoint[],
  selectedIds: string[],
): [number, number] {
  let min = Infinity
  let max = -Infinity

  data.forEach((point) => {
    selectedIds.forEach((id) => {
      const value = point.values[id]
      if (typeof value === 'number') {
        min = Math.min(min, value)
        max = Math.max(max, value)
      }
    })
  })

  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return [0, 5]
  }

  if (min === max) {
    const pad = min === 0 ? 5 : min * 0.2
    return [Math.max(0, min - pad), max + pad]
  }

  const span = max - min
  const padding = Math.max(1, span * 0.1)
  const lower = Math.max(0, min - padding)
  const upper = Math.min(100, max + padding)

  return [Number(lower.toFixed(2)), Number(upper.toFixed(2))]
}

