import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxEffectiveRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_effective_rate/types';

interface TaxEffectiveRateDetailProps {
  data: TaxEffectiveRate;
}

// --- small helpers ---------------------------------------------------------
const formatCurrency = (
  value: number | string | null | undefined,
  locale = 'id-ID',
  currency = 'IDR',
) => {
  if (value === null || value === undefined || value === '') return '—';
  const num = typeof value === 'string' ? Number(value) : value;
  if (Number.isNaN(num as number)) return String(value);
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(num as number);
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

const TaxEffectiveRateDetailComponent: React.FC<
  TaxEffectiveRateDetailProps
> = ({ data }) => {
  const { t } = getTranslation();

  return (
    <div className='w-full'>
      <div className='rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 overflow-hidden'>
        {/* Header */}
        <header className='flex items-start justify-between gap-4 px-6 py-5 border-b border-gray-100 dark:border-gray-800'>
          <div className='space-y-1'>
            <h2 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100'>
              {t('tax_effective_rate') || 'Tax Effective Rate'} {t('detail')}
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
              label={t('marital_status') || 'Marital Status'}
              value={
                data.maritalStatus
                  ? `${data.maritalStatus.code} — ${data.maritalStatus.description}`
                  : data.marital_status_id || '—'
              }
            />
            <FieldRow
              label={t('employment_type') || 'Employment Type'}
              value={data.employment_type || '—'}
            />
            <FieldRow
              label={t('dependents_count') || 'Dependents'}
              value={data.dependents_count ?? '—'}
            />
            <FieldRow
              label={t('income_min') || 'Income Min'}
              value={formatCurrency(data.income_min)}
            />
            <FieldRow
              label={t('income_max') || 'Income Max'}
              value={formatCurrency(data.income_max)}
            />
            <FieldRow
              label={t('effective_rate') || 'Effective Rate'}
              value={
                data.effective_rate !== undefined &&
                data.effective_rate !== null
                  ? `${data.effective_rate}%`
                  : '—'
              }
            />
            <FieldRow label={t('year') || 'Year'} value={data.year ?? '—'} />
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
          {data.maritalStatus && (
            <Section title={t('marital_status') || 'Marital Status'}>
              <FieldRow
                label={t('category') || 'Category'}
                value={data.maritalStatus.category ?? '—'}
              />
              <FieldRow
                label={t('code') || 'Code'}
                value={data.maritalStatus.code ?? '—'}
              />
              <FieldRow
                label={t('description') || 'Description'}
                value={data.maritalStatus.description ?? '—'}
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

export default TaxEffectiveRateDetailComponent;
