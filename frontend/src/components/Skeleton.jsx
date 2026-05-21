import React from 'react'

export function SkeletonRow({ cols = 5 }) {
  const widths = ['w-12', 'w-32', 'w-24', 'w-40', 'w-20', 'w-16', 'w-28']
  return (
    <tr className="border-b border-border/60">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="table-td">
          <div className={`h-3 skeleton rounded ${widths[i % widths.length]}`} />
        </td>
      ))}
    </tr>
  )
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return <>{Array.from({ length: rows }).map((_, i) => <SkeletonRow key={i} cols={cols} />)}</>
}

export function SkeletonCard() {
  return (
    <div className="card space-y-3 animate-pulse">
      <div className="h-3 skeleton rounded w-1/3" />
      <div className="h-3 skeleton rounded w-2/3" />
      <div className="h-3 skeleton rounded w-1/2" />
    </div>
  )
}

export function StatCardSkeleton() {
  return (
    <div className="stat-card animate-pulse">
      <div className="h-3 skeleton rounded w-20" />
      <div className="h-6 skeleton rounded w-28" />
    </div>
  )
}
