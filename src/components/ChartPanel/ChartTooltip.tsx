import type { ChartPoint, VariationMeta } from '../../types/chart'
import styles from './ChartTooltip.module.css'

const percentFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'percent',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

interface TooltipPayloadEntry {
  dataKey?: string | number
  value?: number
  payload?: ChartPoint
}

interface CustomTooltipProps {
  active?: boolean
  label?: string
  payload?: TooltipPayloadEntry[]
  variations: VariationMeta[]
  selectedIds: string[]
}

const ChartTooltip = ({
  active,
  payload,
  label,
  variations,
  selectedIds,
}: CustomTooltipProps) => {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  const dataPoint = payload[0]?.payload

  const rows = variations
    .filter((variation) => selectedIds.includes(variation.id))
    .map((variation) => {
      const targetKey = `values.${variation.id}`
      const match = payload.find((item) => {
        if (item.dataKey == null) {
          return false
        }
        return String(item.dataKey) === targetKey
      })

      return {
        id: variation.id,
        name: variation.name,
        color: variation.color,
        value: typeof match?.value === 'number' ? match.value : null,
      }
    })
    .filter((row) => row.value !== null) as Array<{
    id: string
    name: string
    color: string
    value: number
  }>

  if (!rows.length) {
    return null
  }

  const bestValue = Math.max(...rows.map((row) => row.value))
  const displayLabel = dataPoint?.tooltipLabel ?? label

  return (
    <div className={styles.tooltip}>
      <div className={styles.date}>{displayLabel}</div>
      <div className={styles.list}>
        {rows.map((row) => (
          <div className={styles.item} key={row.id}>
            <div className={styles.left}>
              <span
                className={styles.bullet}
                style={{ backgroundColor: row.color }}
              />
              <span>{row.name}</span>
            </div>
            <div className={styles.value}>
              {row.value === bestValue && <TrophyIcon />}
              {percentFormatter.format(row.value / 100)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const TrophyIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    aria-hidden="true"
    className={styles.icon}
  >
    <path
      d="M19 5h2v3a4 4 0 0 1-4 4h-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5 5H3v3a4 4 0 0 0 4 4h1"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 5h8v5a4 4 0 0 1-4 4 4 4 0 0 1-4-4Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M12 14v4m-3 3h6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export default ChartTooltip

