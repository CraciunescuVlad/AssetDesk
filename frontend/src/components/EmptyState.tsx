import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  text?: string
  children?: ReactNode
}

export default function EmptyState({ title, text, children }: EmptyStateProps) {
  return (
    <div className="empty">
      <div className="empty-icon">∅</div>
      <p className="empty-title">{title}</p>
      {text && <p className="empty-text">{text}</p>}
      {children}
    </div>
  )
}
