'use client'

import React from 'react'

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string
}

export default function Input({ label, className = '', ...rest }: Props) {
  return (
    <label className="block">
      {label && <div className="text-sm text-font-teks-tipis mb-2">{label}</div>}
      <input
        {...rest}
        style={{
          borderColor: 'var(--garis-tabel-stroke-button)',
          backgroundColor: 'var(--kolom-teks-formulir)',
          color: 'var(--font-teks-standar)'
        }}
        className={`w-full px-4 py-3 rounded text-sm shadow-sm ${className}`}
      />
    </label>
  )
}
