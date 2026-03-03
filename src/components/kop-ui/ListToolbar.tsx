'use client'

import React from 'react'
import TableControls, { type ControlColumn } from './TableControls'

type Props = {
  title: string

  // Table controls
  columns: ControlColumn[]
  visibleKeys: string[]
  onVisibleKeysChange: (keys: string[]) => void
  query: string
  onQueryChange: (v: string) => void
  searchKey: string
  onSearchKeyChange: (key: string) => void

  // Optional behavior
  hideFilter?: boolean
  actions?: React.ReactNode
}

export default function ListToolbar({
  title,
  columns,
  visibleKeys,
  onVisibleKeysChange,
  query,
  onQueryChange,
  searchKey,
  onSearchKeyChange,
  hideFilter,
  actions,
}: Props) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="text-lg font-semibold text-font-teks-tebal whitespace-nowrap">{title}</div>
      <div className="min-w-0 flex-1 flex justify-end">
        <TableControls
          compact
          noWrap
          className="w-full justify-end"
          columns={columns}
          visibleKeys={visibleKeys}
          onVisibleKeysChange={onVisibleKeysChange}
          query={query}
          onQueryChange={onQueryChange}
          searchKey={searchKey}
          onSearchKeyChange={onSearchKeyChange}
          hideFilter={hideFilter}
          trailing={actions}
          searchInputClassName="form-control w-80"
        />
      </div>
    </div>
  )
}
