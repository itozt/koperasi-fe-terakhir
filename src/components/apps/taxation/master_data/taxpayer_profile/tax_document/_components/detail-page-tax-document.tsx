import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxDocument } from '@/hooks/taxation/master_data/taxpayer_profile/tax_document/types';

interface TaxDocumentDetailProps {
  data: TaxDocument;
}

// --- small helpers ---------------------------------------------------------
const formatDate = (value?: string | null, locale = 'id-ID') => {
  if (!value) return '—';
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(d);
  } catch {
    return String(value);
  }
};

const FieldRow: React.FC<{ label: string; value?: React.ReactNode }> = ({
  label,
  value,
}) => (
  <div className='flex flex-col gap-1'>
    <dt className='text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide'>
      {label}
    </dt>
    <dd className='text-sm md:text-base text-gray-900 dark:text-gray-100 break-words'>
      {value ?? '—'}
    </dd>
  </div>
);

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <section aria-labelledby={`${title}-heading`} className='space-y-4'>
    <h3
      id={`${title}-heading`}
      className='text-sm font-semibold text-gray-700 dark:text-gray-200'
    >
      {title}
    </h3>
    <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>{children}</div>
  </section>
);

const TaxDocumentDetailComponent: React.FC<TaxDocumentDetailProps> = ({
  data,
}) => {
  const { t } = getTranslation();

  return (
    <div className='w-full'>
      <div className='rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 overflow-hidden'>
        {/* Header */}
        <header className='flex items-start justify-between gap-4 px-6 py-5 border-b border-gray-100 dark:border-gray-800'>
          <div className='space-y-1'>
            <h2 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100'>
              {t('tax_document') || 'Tax Document'} {t('detail')}
            </h2>
          </div>
        </header>

        {/* Body */}
        <div className='px-6 py-6 space-y-8'>
          <Section title={t('general_information') || 'General'}>
            <FieldRow
              label={t('document_name') || 'Document Name'}
              value={data.document_name}
            />
            <FieldRow
              label={t('document_number') || 'Document Number'}
              value={data.document_number || '—'}
            />
            <FieldRow
              label={t('document_type') || 'Document Type'}
              value={
                data.documentType
                  ? `${data.documentType.code} — ${
                      data.documentType.description ?? ''
                    }`
                  : data.document_type_id || '—'
              }
            />
            <FieldRow
              label={t('status') || 'Status'}
              value={
                data.status
                  ? `${data.status.code} — ${data.status.description ?? ''}`
                  : data.status_id || '—'
              }
            />
            <FieldRow
              label={t('issue_date') || 'Issue Date'}
              value={formatDate(data.issue_date)}
            />
            <FieldRow
              label={t('expiry_date') || 'Expiry Date'}
              value={formatDate(data.expiry_date)}
            />
            <FieldRow
              label={t('issued_by') || 'Issued By'}
              value={data.issued_by || '—'}
            />
            <FieldRow
              label={t('taxpayer') || 'Taxpayer'}
              value={
                data.taxpayer
                  ? `${data.taxpayer.tax_number ?? data.taxpayer.id} — ${
                      data.taxpayer.company_name ?? ''
                    }`
                  : data.taxpayer_id || '—'
              }
            />
            <FieldRow
              label={t('branch') || 'Branch'}
              value={
                data.branch
                  ? `${data.branch.branch_code ?? data.branch.id} — ${
                      data.branch.branch_name ?? ''
                    }`
                  : data.branch_id || '—'
              }
            />
            <FieldRow
              label={t('file_url') || 'File'}
              value={
                data.file_url ? (
                  <a
                    className='text-primary underline'
                    href={data.file_url}
                    target='_blank'
                    rel='noreferrer'
                  >
                    Download
                  </a>
                ) : (
                  '—'
                )
              }
            />
          </Section>

          {/* Relations expanded */}
          {data.documentType && (
            <Section title={t('document_type') || 'Document Type'}>
              <FieldRow
                label={t('code') || 'Code'}
                value={data.documentType.code}
              />
              <FieldRow
                label={t('description') || 'Description'}
                value={data.documentType.description || '—'}
              />
            </Section>
          )}
          {data.status && (
            <Section title={t('status') || 'Status'}>
              <FieldRow label={t('code') || 'Code'} value={data.status.code} />
              <FieldRow
                label={t('description') || 'Description'}
                value={data.status.description || '—'}
              />
            </Section>
          )}

          {/* Notes */}
          <section className='space-y-2'>
            <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-200'>
              {t('description') || 'Description'}
            </h3>
            <p className='text-sm md:text-base text-gray-900 dark:text-gray-100 whitespace-pre-line'>
              {data.description ? String(data.description) : '—'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TaxDocumentDetailComponent;
