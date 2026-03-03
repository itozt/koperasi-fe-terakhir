'use client'

import React from 'react'

type Props = {
  title: string
  actions?: React.ReactNode
  className?: string
}

export default function PanelHeader({ title, actions, className }: Props) {
  return (
    <div className={('flex flex-wrap items-center justify-between gap-3 ' + (className ?? '')).trim()}>
      <div className="text-lg font-semibold text-font-teks-tebal">{title}</div>
      {actions ? <div className="flex items-center gap-2 flex-wrap">{actions}</div> : null}
    </div>
  )
}
