'use client'
import React, { useState } from 'react'

type Props = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string
}

export default function PasswordInput({ label, ...rest }: Props) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <div className="flex items-center justify-between">
        {label && <div className="text-sm text-font-teks-tipis mb-2">{label}</div>}
        <button type="button" className="text-xs text-font-teks-tipis" onClick={() => setShow((s) => !s)}>
          {show ? 'Sembunyikan' : 'Tampilkan'}
        </button>
      </div>
      <input
        {...rest}
        type={show ? 'text' : 'password'}
        style={{
          borderColor: 'var(--garis-tabel-stroke-button)',
          backgroundColor: 'var(--kolom-teks-formulir)',
          color: 'var(--font-teks-standar)'
        }}
        className="w-full px-4 py-3 rounded text-sm shadow-sm"
      />
    </div>
  )
}
