import {
  Area,
  CartesianGrid,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Line,
} from 'recharts'
import clsx from 'clsx'
import type {
  ChartPoint,
  LineStyle,
  VariationMeta,
} from '../../types/chart'
import ChartTooltip from './ChartTooltip'
import styles from './ChartPanel.module.css'

interface ChartPanelProps {
  data: ChartPoint[]
  variations: VariationMeta[]
  selectedIds: string[]
  lineStyle: LineStyle
  yDomain: [number, number]
  chartRef: React.RefObject<HTMLDivElement | null>
  isPanning: boolean
  canPan: boolean
}

const ChartPanel = ({
  data,
  variations,
  selectedIds,
  lineStyle,
  yDomain,
  chartRef,
  isPanning,
  canPan,
}: ChartPanelProps) => {
  const activeVariations = variations.filter((variation) =>
    selectedIds.includes(variation.id),
  )

  if (!data.length) {
    return <div className={styles.empty}>No data to display</div>
  }

  const lineType = lineStyle === 'smooth' ? 'monotone' : 'linear'

  return (
    <div
      className={clsx(
        styles.card,
        canPan && styles.canPan,
        isPanning && styles.isPanning,
      )}
      ref={chartRef}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={data}
          margin={{ top: 24, right: 24, left: 8, bottom: 12 }}
        >
          <defs>
            {activeVariations.map((variation) => (
              <linearGradient
                key={variation.id}
                id={`area-${variation.id}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor={variation.color}
                  stopOpacity={0.35}
                />
                <stop
                  offset="95%"
                  stopColor={variation.color}
                  stopOpacity={0}
                />
              </linearGradient>
            ))}
          </defs>

          <CartesianGrid
            vertical={false}
            strokeDasharray="2 8"
            stroke="var(--grid-line)"
          />
          <XAxis
            dataKey="axisLabel"
            tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={(value) => `${value.toFixed(0)}%`}
            domain={yDomain}
            tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={50}
          />
          <Tooltip
            cursor={{
              stroke: 'var(--accent-primary)',
              strokeWidth: 1,
              strokeDasharray: '4 4',
            }}
            content={
              <ChartTooltip
                selectedIds={selectedIds}
                variations={variations}
              />
            }
          />

          {lineStyle === 'area'
            ? activeVariations.map((variation) => (
                <Area
                  key={variation.id}
                  type="monotone"
                  dataKey={`values.${variation.id}`}
                  stroke={variation.color}
                  fillOpacity={1}
                  fill={`url(#area-${variation.id})`}
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 4 }}
                  isAnimationActive
                />
              ))
            : activeVariations.map((variation) => (
                <Line
                  key={variation.id}
                  type={lineType}
                  dataKey={`values.${variation.id}`}
                  stroke={variation.color}
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 4 }}
                  isAnimationActive
                />
              ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

export default ChartPanel

