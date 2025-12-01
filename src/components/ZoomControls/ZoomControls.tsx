import styles from './ZoomControls.module.css'

interface ZoomControlsProps {
  onZoomIn: () => void
  onZoomOut: () => void
  onReset: () => void
  isResetDisabled: boolean
  isZoomInDisabled?: boolean
  isZoomOutDisabled?: boolean
}

const ZoomControls = ({
  onZoomIn,
  onZoomOut,
  onReset,
  isResetDisabled,
  isZoomInDisabled,
  isZoomOutDisabled,
}: ZoomControlsProps) => {
  return (
    <div className={styles.wrapper}>
      <label className={styles.caption}>Zoom</label>
      <div className={styles.buttons}>
        <button
          type="button"
          onClick={onZoomOut}
          aria-label="Zoom out"
          disabled={isZoomOutDisabled}
        >
          -
        </button>
        <button
          type="button"
          onClick={onZoomIn}
          aria-label="Zoom in"
          disabled={isZoomInDisabled}
        >
          +
        </button>
        <button
          type="button"
          className={styles.reset}
          onClick={onReset}
          disabled={isResetDisabled}
        >
          Reset
        </button>
      </div>
    </div>
  )
}

export default ZoomControls

