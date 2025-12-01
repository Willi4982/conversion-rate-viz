import clsx from 'clsx'
import type { ThemeMode } from '../../types/chart'
import styles from './ThemeToggle.module.css'

interface ThemeToggleProps {
  value: ThemeMode
  onChange: (mode: ThemeMode) => void
}

const ThemeToggle = ({ value, onChange }: ThemeToggleProps) => {
  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        className={clsx(styles.button, value === 'light' && styles.active)}
        onClick={() => onChange('light')}
        aria-label="Switch to light theme"
      >
        <SunIcon />
      </button>
      <button
        type="button"
        className={clsx(styles.button, value === 'dark' && styles.active)}
        onClick={() => onChange('dark')}
        aria-label="Switch to dark theme"
      >
        <MoonIcon />
      </button>
    </div>
  )
}

const SunIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="5" fill="currentColor" />
    <path
      d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
)

const MoonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      d="M21 14.5A8.5 8.5 0 0 1 9.5 3a8.5 8.5 0 1 0 11.5 11.5Z"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export default ThemeToggle

