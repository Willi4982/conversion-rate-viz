import clsx from 'clsx'
import styles from './SegmentedControl.module.css'

export interface SegmentedOption<T extends string> {
  label: string
  value: T
}

interface SegmentedControlProps<T extends string> {
  label?: string
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  size?: 'sm' | 'md'
}

const SegmentedControl = <T extends string>({
  label,
  options,
  value,
  onChange,
  size = 'md',
}: SegmentedControlProps<T>) => {
  return (
    <div className={styles.wrapper}>
      {label && <label className={styles.caption}>{label}</label>}
      <div className={clsx(styles.control, styles[size])}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={clsx(
              styles.option,
              value === option.value && styles.active,
            )}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default SegmentedControl

