'use client'

import React from 'react'
import Link from 'next/link'

export type ReportItem = {
  label: string
  value: React.ReactNode
  color?: string
}

type Props = {
  title: string
  items: ReportItem[]
  className?: string
  href?: string
}

export default function ReportPanel({ title, items, className, href }: Props) {
  const baseClassName = (
    'block w-full bg-panel border border-stroke rounded-xl p-2.5 ' +
    (href ? 'cursor-pointer hover:shadow-md transition-shadow ' : '') +
    (className ?? '')
  ).trim()

  const content = (
    <>
      <div className="text-lg font-semibold text-font-teks-tebal">{title}</div>
      <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-1">
        {items.map((it, idx) => (
          <div key={idx} className="min-w-0 rounded-lg p-1.5" style={{ backgroundColor: 'var(--background-tabel)' }}>
            <div className="text-[10px] leading-tight truncate" style={{ color: it.color ?? 'var(--font-teks-tipis)' }}>
              {it.label}
            </div>
            <div className="text-lg font-bold leading-tight text-font-teks-tebal">{it.value}</div>
          </div>
        ))}
      </div>
    </>
  )

  if (href) {
    return (
      <Link href={href} className={baseClassName}>
        {content}
      </Link>
    )
  }

  return <div className={baseClassName}>{content}</div>
}
