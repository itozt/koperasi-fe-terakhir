import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_rate/types';

interface TaxRateDetailProps {
  data: TaxRate;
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

const TaxRateDetailComponent: React.FC<TaxRateDetailProps> = ({ data }) => {
  const { t } = getTranslation();

  return (
    <div className='w-full'>
      <div className='rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 overflow-hidden'>
        {/* Header */}
        <header className='flex items-start justify-between gap-4 px-6 py-5 border-b border-gray-100 dark:border-gray-800'>
          <div className='space-y-1'>
            <h2 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100'>
              {t('tax_rate') || 'Tax Rate'} {t('detail')}
            </h2>
          </div>
        </header>

        {/* Body */}
        <div className='px-6 py-6 space-y-8'>
          {/* Core info */}
          <Section title={t('general_information') || 'General'}>
            <FieldRow
              label={t('tax_type') || 'Tax Type'}
              value={
                data.taxType
                  ? `${data.taxType.code} — ${data.taxType.name}`
                  : data.tax_type_id || '—'
              }
            />
            <FieldRow
              label={t('tax_object_code') || 'Tax Object Code'}
              value={
                data.taxObjectCode
                  ? `${data.taxObjectCode.code} — ${
                      data.taxObjectCode.description ?? ''
                    }`
                  : data.tax_object_code_id || '—'
              }
            />
            <FieldRow label={t('code') || 'Code'} value={data.code} />
            <FieldRow
              label={t('description') || 'Description'}
              value={data.description}
            />
            <FieldRow
              label={t('percentage') || 'Percentage'}
              value={`${data.percentage}%`}
            />
            <FieldRow
              label={t('effective_date') || 'Effective Date'}
              value={formatDate(data.effective_date)}
            />
            <FieldRow
              label={t('end_date') || 'End Date'}
              value={formatDate(data.end_date ?? undefined)}
            />
            <FieldRow
              label={t('min_threshold') || 'Min Threshold'}
              value={data.min_threshold ?? '—'}
            />
            <FieldRow
              label={t('max_threshold') || 'Max Threshold'}
              value={data.max_threshold ?? '—'}
            />
          </Section>

          {/* Relations expanded */}
          {data.taxType && (
            <Section title={t('tax_type') || 'Tax Type'}>
              <FieldRow label={t('code') || 'Code'} value={data.taxType.code} />
              <FieldRow label={t('name') || 'Name'} value={data.taxType.name} />
              <FieldRow
                label={t('description') || 'Description'}
                value={data.taxType.description ?? '—'}
              />
            </Section>
          )}
          {data.taxObjectCode && (
            <Section title={t('tax_object_code') || 'Tax Object Code'}>
              <FieldRow
                label={t('code') || 'Code'}
                value={data.taxObjectCode.code}
              />
              <FieldRow
                label={t('description') || 'Description'}
                value={data.taxObjectCode.description ?? '—'}
              />
              <FieldRow
                label={t('default_rate') || 'Default Rate'}
                value={data.taxObjectCode.default_rate ?? '—'}
              />
            </Section>
          )}

          {/* Notes */}
          <section className='space-y-2'>
            <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-200'>
              {t('notes')}
            </h3>
            <p className='text-sm md:text-base text-gray-900 dark:text-gray-100 whitespace-pre-line'>
              {data.notes ? String(data.notes) : '—'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default TaxRateDetailComponent;
