'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'

type Props = {
  open: boolean
  title?: string
  children: React.ReactNode
  onClose: () => void
  footer?: React.ReactNode
  footerClassName?: string
  widthClassName?: string
  showHeaderClose?: boolean
}

export default function Modal({
  open,
  title,
  children,
  onClose,
  footer,
  footerClassName,
  widthClassName = 'max-w-2xl',
  showHeaderClose = false,
}: Props) {
  const [mounted, setMounted] = useState(open)
  const [visible, setVisible] = useState(open)
  const portalTarget = useMemo(() => {
    if (typeof document === 'undefined') return null
    return document.body
  }, [])

  const exitMs = 180

  useEffect(() => {
    if (open) {
      setMounted(true)
      requestAnimationFrame(() => setVisible(true))
      return
    }

    if (!mounted) return
    setVisible(false)
    const t = window.setTimeout(() => setMounted(false), exitMs)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (!open) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!mounted) return null

  const modal = (
    <div className="fixed inset-0 z-50" role="presentation">
      {/* Semi-transparent backdrop overlay covering entire viewport */}
      <div
        className={`absolute inset-0 bg-black/50 dark:bg-black/60 transition-opacity duration-200 ease-out ${visible ? 'opacity-100' : 'opacity-0'}`}
        onMouseDown={onClose}
      />

      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div
          className={`w-full ${widthClassName} max-h-[calc(100vh-48px)] flex flex-col overflow-hidden rounded-xl bg-panel shadow-2xl border border-stroke transition-opacity duration-200 ease-out ${
            visible ? 'opacity-100 animate-modal-in' : 'opacity-0'
          }`}
          onMouseDown={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
        >
          {title ? (
            <div className="flex items-center justify-between px-4 py-3 border-b border-stroke">
              <div className="text-lg font-semibold text-font-teks-tebal">{title}</div>
              {showHeaderClose ? null : null}
            </div>
          ) : null}

          <div className="px-4 py-3 flex-1 min-h-0 overflow-auto">{children}</div>

          {footer ? (
            <div className={`px-4 py-3 border-t border-stroke flex items-center gap-3 ${footerClassName ?? 'justify-end'}`.trim()}>
              {footer}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )

  return portalTarget ? createPortal(modal, portalTarget) : modal
}
