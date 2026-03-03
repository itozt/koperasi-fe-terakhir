'use client'

import React from 'react'

import { IconAlertCircle } from '@/components/icons'

/* ──────── Skeleton bar ──────── */
function SkeletonBar({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-kop-stroke/40 ${className}`} />
}

/* ──────── Full-page loader ──────── */
export function ShuPageSkeleton() {
  return (
    <div className="p-1 md:p-2 space-y-2">
      {/* Header skeleton */}
      <div className="bg-panel border border-stroke rounded-xl p-3 md:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-2">
            <SkeletonBar className="h-5 w-48" />
            <SkeletonBar className="h-3 w-32" />
          </div>
          <SkeletonBar className="h-8 w-[100px]" />
        </div>
      </div>
      {/* Content skeleton */}
      <div className="bg-panel border border-stroke rounded-xl p-3 md:p-4 space-y-3">
        <SkeletonBar className="h-4 w-40" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center justify-between">
            <SkeletonBar className="h-3 w-[60%]" />
            <SkeletonBar className="h-3 w-[25%]" />
          </div>
        ))}
      </div>
    </div>
  )
}

/* ──────── Inline table skeleton ──────── */
export function ShuTableSkeleton({ rows = 5, cols = 3 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-2 animate-pulse">
      {[...Array(rows)].map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          {[...Array(cols)].map((_, j) => (
            <SkeletonBar key={j} className={`h-3 ${j === 0 ? 'w-[40%]' : 'w-[20%]'}`} />
          ))}
        </div>
      ))}
    </div>
  )
}

/* ──────── Error banner ──────── */
export function ShuErrorBanner({
  message,
  onRetry,
}: {
  message: string
  onRetry?: () => void
}) {
  return (
    <div className="rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-900/20 p-4 flex items-center gap-3">
      <IconAlertCircle className="h-5 w-5 text-rose-500 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-rose-700 dark:text-rose-300">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 text-xs font-medium text-rose-600 dark:text-rose-400 underline hover:text-rose-800"
        >
          Coba Lagi
        </button>
      )}
    </div>
  )
}

/* ──────── Generic async data hook ──────── */
export function useShuData<T>(
  fetcher: () => Promise<T>,
  deps: React.DependencyList,
): { data: T | null; loading: boolean; error: string | null; refetch: () => void } {
  const [data, setData] = React.useState<T | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)
  const [retryCount, setRetryCount] = React.useState(0)

  React.useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    fetcher()
      .then((result) => {
        if (!cancelled) {
          setData(result)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, retryCount])

  const refetch = React.useCallback(() => setRetryCount((c) => c + 1), [])

  return { data, loading, error, refetch }
}
