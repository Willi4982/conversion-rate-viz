import { toPng } from 'html-to-image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ChartPanel from './components/ChartPanel/ChartPanel'
import SegmentedControl from './components/SegmentedControl/SegmentedControl'
import ThemeToggle from './components/ThemeToggle/ThemeToggle'
import VariationSelector from './components/VariationSelector/VariationSelector'
import ZoomControls from './components/ZoomControls/ZoomControls'
import styles from './App.module.css'
import { computeYDomain } from './utils/chartMath'
import { preparedDataset } from './utils/prepareDataset'
import type {
  ChartGranularity,
  LineStyle,
  ThemeMode,
} from './types/chart'

const dataset = preparedDataset

function App() {
  const [granularity, setGranularity] =
    useState<ChartGranularity>('day')
  const [lineStyle, setLineStyle] = useState<LineStyle>('smooth')
  const [theme, setTheme] = useState<ThemeMode>('dark')
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    dataset.variations.map((variation) => variation.id),
  )
  const [zoomRange, setZoomRange] = useState<[number, number] | null>(null)
  const [isExporting, setIsExporting] = useState(false)
  const [isPanning, setIsPanning] = useState(false)
  const chartRef = useRef<HTMLDivElement | null>(null)
  const dragState = useRef<{
    pointerId: number
    startX: number
    startRange: [number, number]
  } | null>(null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    setZoomRange(null)
  }, [granularity, selectedIds])

  useEffect(() => {
    if (!zoomRange) {
      dragState.current = null
      setIsPanning(false)
    }
  }, [zoomRange])

  const currentData =
    granularity === 'day' ? dataset.day : dataset.week

  // Keep the entire chronological axis so zoom/pan stay stable when series have gaps.
  const dataForChart = currentData

  useEffect(() => {
    if (!zoomRange) return
    const total = dataForChart.length
    if (total === 0) {
      setZoomRange(null)
      return
    }
    let [start, end] = zoomRange
    const span = end - start
    const maxIndex = total - 1
    if (start < 0) start = 0
    if (end < 0) end = 0
    if (start > maxIndex) start = maxIndex
    if (end > maxIndex) {
      const nextEnd = maxIndex
      const nextStart = Math.max(0, nextEnd - span)
      setZoomRange([nextStart, nextEnd])
      return
    }
    if (start === 0 && end === 0 && total === 1) {
      return
    }
    if (end >= total) {
      const nextEnd = total - 1
      const nextStart = Math.max(0, nextEnd - span)
      setZoomRange([nextStart, nextEnd])
    }
  }, [dataForChart.length, zoomRange])

  const visibleData = useMemo(() => {
    if (!zoomRange) {
      return dataForChart
    }
    const [start, end] = zoomRange
    return dataForChart.slice(start, end + 1)
  }, [dataForChart, zoomRange])

  const yDomain = useMemo(
    () => computeYDomain(visibleData, selectedIds),
    [visibleData, selectedIds],
  )

  const handleToggleVariation = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) {
          return prev
        }
        return prev.filter((entry) => entry !== id)
      }
      return [...prev, id]
    })
  }

  const handleSelectAll = () => {
    setSelectedIds(dataset.variations.map((variation) => variation.id))
  }

  const totalPoints = dataForChart.length
  const defaultRange: [number, number] =
    totalPoints > 0 ? [0, totalPoints - 1] : [0, 0]
  const currentRange = zoomRange ?? defaultRange
  const rangeLength =
    totalPoints > 0 ? currentRange[1] - currentRange[0] + 1 : 0
  const minRangeLength = totalPoints ? Math.min(totalPoints, 5) : 0
  const canZoomIn = totalPoints > 0 && rangeLength > minRangeLength
  const canZoomOut = totalPoints > 0 && rangeLength < totalPoints

  const zoomAroundPoint = useCallback(
    (centerIndex: number, zoomIn: boolean) => {
      const total = dataForChart.length
      if (total === 0) return
      const span = currentRange[1] - currentRange[0] + 1
      const factor = zoomIn ? 0.8 : 1.25
      let nextSpan = Math.round(span * factor)
      nextSpan = Math.max(minRangeLength, Math.min(nextSpan, total))
      if (nextSpan >= total) {
        setZoomRange(null)
        return
      }
      const maxIndex = total - 1
      const clampedCenter = Math.min(maxIndex, Math.max(0, Math.round(centerIndex)))
      let start = Math.round(clampedCenter - nextSpan / 2)
      let end = start + nextSpan - 1
      if (start < 0) {
        end += -start
        start = 0
      }
      if (end > maxIndex) {
        start -= end - maxIndex
        end = maxIndex
        if (start < 0) start = 0
      }
      setZoomRange([start, end])
    },
    [dataForChart.length, currentRange, minRangeLength],
  )

  const handleZoomIn = () => {
    if (!canZoomIn) return
    const center = Math.round((currentRange[0] + currentRange[1]) / 2)
    zoomAroundPoint(center, true)
  }

  const handleZoomOut = () => {
    if (!canZoomOut) return
    const center = Math.round((currentRange[0] + currentRange[1]) / 2)
    zoomAroundPoint(center, false)
  }

  const handleResetZoom = () => setZoomRange(null)

  useEffect(() => {
    const node = chartRef.current
    if (!node) {
      return
    }

    const handleWheel = (event: WheelEvent) => {
      if (totalPoints <= minRangeLength) {
        return
      }
      const rect = node.getBoundingClientRect()
      if (!rect.width) return
      event.preventDefault()
      const ratio = (event.clientX - rect.left) / rect.width
      const clampedRatio = Math.min(1, Math.max(0, ratio))
      const span = currentRange[1] - currentRange[0]
      const centerIndex = currentRange[0] + clampedRatio * span
      zoomAroundPoint(centerIndex, event.deltaY < 0)
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!zoomRange) return
      event.preventDefault()
      node.setPointerCapture(event.pointerId)
      dragState.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startRange: [...currentRange] as [number, number],
      }
      setIsPanning(true)
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (!dragState.current || !zoomRange) return
      const rect = node.getBoundingClientRect()
      if (!rect.width) return
      event.preventDefault()
      const { startX, startRange } = dragState.current
      const dx = event.clientX - startX
      const span = startRange[1] - startRange[0] + 1
      const deltaIndex = Math.round((dx / rect.width) * span)
      if (deltaIndex === 0) return
      let newStart = startRange[0] - deltaIndex
      let newEnd = startRange[1] - deltaIndex
      const maxIndex = totalPoints - 1
      if (newStart < 0) {
        newEnd += -newStart
        newStart = 0
      }
      if (maxIndex >= 0 && newEnd > maxIndex) {
        const overflow = newEnd - maxIndex
        newStart = Math.max(0, newStart - overflow)
        newEnd = maxIndex
      }
      if (maxIndex >= 0 && newStart === 0 && newEnd === maxIndex) {
        setZoomRange(null)
        dragState.current = null
        setIsPanning(false)
        return
      }
      setZoomRange([newStart, newEnd])
      dragState.current = {
        pointerId: dragState.current.pointerId,
        startX: event.clientX,
        startRange: [newStart, newEnd],
      }
      setIsPanning(true)
    }

    const handlePointerUp = (event: PointerEvent) => {
      if (dragState.current?.pointerId === event.pointerId) {
        node.releasePointerCapture(event.pointerId)
        dragState.current = null
        setIsPanning(false)
      }
    }

    node.addEventListener('wheel', handleWheel, { passive: false })
    node.addEventListener('pointerdown', handlePointerDown)
    node.addEventListener('pointermove', handlePointerMove)
    node.addEventListener('pointerup', handlePointerUp)
    node.addEventListener('pointercancel', handlePointerUp)

    return () => {
      node.removeEventListener('wheel', handleWheel)
      node.removeEventListener('pointerdown', handlePointerDown)
      node.removeEventListener('pointermove', handlePointerMove)
      node.removeEventListener('pointerup', handlePointerUp)
      node.removeEventListener('pointercancel', handlePointerUp)
      setIsPanning(false)
    }
  }, [
    currentRange,
    minRangeLength,
    totalPoints,
    zoomAroundPoint,
    zoomRange,
  ])

  const handleExport = async () => {
    if (!chartRef.current) return
    try {
      setIsExporting(true)
      const background = getComputedStyle(
        document.documentElement,
      ).getPropertyValue('--surface-card')

      const dataUrl = await toPng(chartRef.current, {
        backgroundColor: background.trim() || undefined,
        pixelRatio: 2,
      })
      const link = document.createElement('a')
      link.download = `conversion-rate-${granularity}.png`
      link.href = dataUrl
      link.click()
    } catch (error) {
      console.error('Failed to export chart', error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className={styles.app}>
      <main className={styles.panel}>
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h1 className={styles.title}>Conversion rate overview</h1>
          </div>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.exportButton}
              onClick={handleExport}
              disabled={isExporting}
            >
              {isExporting ? 'Preparing...' : 'Export PNG'}
            </button>
            <ThemeToggle value={theme} onChange={setTheme} />
          </div>
        </div>

        <div className={styles.controlsRow}>
          <div className={styles.variationBlock}>
            <VariationSelector
              variations={dataset.variations}
              selectedIds={selectedIds}
              onToggle={handleToggleVariation}
              onSelectAll={handleSelectAll}
            />
          </div>

          <SegmentedControl
            label="Time grain"
            options={[
              { label: 'Day', value: 'day' },
              { label: 'Week', value: 'week' },
            ]}
            value={granularity}
            onChange={setGranularity}
            size="sm"
          />

          <SegmentedControl
            label="Line style"
            options={[
              { label: 'Line', value: 'line' },
              { label: 'Smooth', value: 'smooth' },
              { label: 'Area', value: 'area' },
            ]}
            value={lineStyle}
            onChange={setLineStyle}
            size="sm"
          />

          <ZoomControls
            onZoomIn={handleZoomIn}
            onZoomOut={handleZoomOut}
            onReset={handleResetZoom}
            isResetDisabled={!zoomRange}
            isZoomInDisabled={!canZoomIn}
            isZoomOutDisabled={!canZoomOut}
          />
        </div>

        <div className={styles.chartSection}>
          <ChartPanel
            data={visibleData}
            variations={dataset.variations}
            selectedIds={selectedIds}
            lineStyle={lineStyle}
            yDomain={yDomain}
            chartRef={chartRef}
            isPanning={isPanning}
            canPan={Boolean(zoomRange)}
          />
          <p className={styles.summaryNote}>
            Hover the chart to inspect daily conversion rates, toggle
            lines to compare variations, or export a snapshot for a
            report.
          </p>
        </div>
      </main>
    </div>
  )
}

export default App
