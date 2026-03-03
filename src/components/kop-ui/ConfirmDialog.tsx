'use client'

import React, { useEffect, useRef } from 'react'
import Swal from 'sweetalert2'
import { useTranslation } from 'react-i18next'

type Props = {
  open: boolean
  title?: string
  message: React.ReactNode
  confirmText?: string
  cancelText?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText,
  cancelText,
  danger = true,
  onConfirm,
  onCancel,
}: Props) {
  const { t } = useTranslation()
  const firedRef = useRef(false)

  const resolvedTitle = title ?? t('confirm')
  const resolvedConfirmText = confirmText ?? t('yes')
  const resolvedCancelText = cancelText ?? t('cancel')

  useEffect(() => {
    if (!open) {
      firedRef.current = false
      return
    }

    if (firedRef.current) return
    firedRef.current = true

    const text = typeof message === 'string' ? message : undefined

    Swal.fire({
      title: resolvedTitle,
      text,
      icon: danger ? 'warning' : 'question',
      backdrop: false,
      showCloseButton: false,
      showCancelButton: true,
      confirmButtonText: resolvedConfirmText,
      cancelButtonText: resolvedCancelText,
      reverseButtons: true,
      focusCancel: true,
      showClass: {
        popup: 'swal-pop-in',
      },
      hideClass: {
        popup: 'swal-pop-out',
      },
    }).then((res) => {
      if (res.isConfirmed) onConfirm()
      else onCancel()
    })
  }, [open, resolvedTitle, message, resolvedConfirmText, resolvedCancelText, danger, onConfirm, onCancel])

  return null
}
