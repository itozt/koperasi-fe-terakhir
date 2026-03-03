'use client'

import React, { useMemo } from 'react'
import Modal from './Modal'
import { useTranslation } from 'react-i18next'
import { IconTrash } from '../icons'

export type DetailField = {
  key: string
  label: string
  value: React.ReactNode
}

type Props = {
  open: boolean
  title: string
  fields: DetailField[]
  onClose: () => void
  onEdit?: () => void
  onDelete?: () => void
  editDisabled?: boolean
  deleteDisabled?: boolean
  widthClassName?: string
}

export default function DetailDataModal({
  open,
  title,
  fields,
  onClose,
  onEdit,
  onDelete,
  editDisabled = false,
  deleteDisabled = false,
  widthClassName = 'max-w-3xl',
}: Props) {
  const { t } = useTranslation()
  const safeFields = useMemo(() => fields.filter((f) => f && f.label), [fields])

  function toScalarText(v: React.ReactNode) {
    if (v === null || typeof v === 'undefined') return ''
    if (typeof v === 'string' || typeof v === 'number') return String(v)
    if (typeof v === 'boolean') return v ? t('yes') : t('no')
    return null
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      widthClassName={widthClassName}
      footerClassName="justify-between"
      footer={
        <>
          {onDelete ? (
            <button
              type="button"
              className="kop-btn kop-btn-danger"
              title={t('delete')}
              aria-label={t('delete')}
              onClick={onDelete}
              disabled={deleteDisabled}
              style={{ padding: '8px 10px', minWidth: 44 }}
            >
              <IconTrash className="w-[18px] h-[18px]" strokeWidth="1.8" aria-hidden="true" />
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            {onEdit ? (
              <button type="button" className="kop-btn kop-btn-primary" onClick={onEdit} disabled={editDisabled}>
                {t('edit')}
              </button>
            ) : null}
            <button type="button" className="kop-btn kop-btn-ghost" onClick={onClose}>
              {t('back')}
            </button>
          </div>
        </>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {safeFields.map((f) => (
          <div key={f.key} className="min-w-0">
            <div className="text-xs text-font-teks-tipis mb-1">{f.label}</div>
            <div className="min-w-0">
              {(() => {
                const scalar = toScalarText(f.value)
                if (scalar !== null) {
                  return (
                    <input
                      className="form-control form-control-sm"
                      readOnly
                      value={scalar}
                      placeholder="-"
                    />
                  )
                }
                return (
                  <div className="form-control form-control-sm" style={{ display: 'flex', alignItems: 'center' }}>
                    <span className="text-font-teks-standar break-words" style={{ width: '100%' }}>
                      {f.value}
                    </span>
                  </div>
                )
              })()}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  )
}
