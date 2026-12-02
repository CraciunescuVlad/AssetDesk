import type { ReactNode } from 'react'

export function Loading() {
  return (
    <div className="loading">
      <span className="spinner" />
      Se încarcă...
    </div>
  )
}

interface AlertProps {
  type?: 'error' | 'success' | 'warning'
  children: ReactNode
  onClose?: () => void
}

export function Alert({ type = 'error', children, onClose }: AlertProps) {
  if (!children) return null
  return (
    <div className={`alert alert-${type}`}>
      <span>{children}</span>
      {onClose && (
        <button className="alert-close" onClick={onClose} aria-label="Închide">
          ×
        </button>
      )}
    </div>
  )
}
