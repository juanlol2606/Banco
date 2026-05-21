import React from 'react'

export default function EmptyState({ icon: Icon, emoji, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-12 h-12 rounded-2xl bg-surface-3 border border-border flex items-center justify-center mb-4">
        {Icon
          ? <Icon size={20} className="text-text-muted" />
          : <span className="text-xl">{emoji || '📭'}</span>
        }
      </div>
      <p className="text-sm font-medium text-text-secondary mb-1">{title}</p>
      {subtitle && <p className="text-xs text-text-muted mb-4">{subtitle}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}
