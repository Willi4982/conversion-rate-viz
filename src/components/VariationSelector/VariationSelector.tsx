import { useEffect, useMemo, useRef, useState } from 'react'
import clsx from 'clsx'
import type { VariationMeta } from '../../types/chart'
import styles from './VariationSelector.module.css'

interface VariationSelectorProps {
  variations: VariationMeta[]
  selectedIds: string[]
  onToggle: (id: string) => void
  onSelectAll: () => void
}

const VariationSelector = ({
  variations,
  selectedIds,
  onToggle,
  onSelectAll,
}: VariationSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const label = useMemo(() => {
    if (selectedIds.length === variations.length) {
      return 'All variations selected'
    }
    if (selectedIds.length === 1) {
      const only = variations.find((variation) => variation.id === selectedIds[0])
      return only?.name ?? '1 variation selected'
    }
    return `${selectedIds.length} variations selected`
  }, [selectedIds, variations])

  return (
    <div className={styles.wrapper} ref={containerRef}>
      <label className={styles.caption}>Variations</label>
      <button
        type="button"
        className={styles.trigger}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-haspopup="true"
        aria-expanded={isOpen}
      >
        <span>{label}</span>
        <ChevronIcon />
      </button>

      {isOpen && (
        <div className={styles.popover} role="listbox">
          <div className={styles.popoverHeader}>
            <span>Pick variations</span>
            <button
              type="button"
              className={styles.selectAll}
              onClick={onSelectAll}
              disabled={selectedIds.length === variations.length}
            >
              Select all
            </button>
          </div>
          <div className={styles.options}>
            {variations.map((variation) => {
              const checked = selectedIds.includes(variation.id)

              return (
                <label
                  key={variation.id}
                  className={clsx(styles.option, checked && styles.optionChecked)}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggle(variation.id)}
                  />
                  <span
                    className={styles.colorDot}
                    style={{ backgroundColor: variation.color }}
                  />
                  <span>{variation.name}</span>
                </label>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

const ChevronIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 12 12"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M3 4.5 6 7.5 9 4.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export default VariationSelector

