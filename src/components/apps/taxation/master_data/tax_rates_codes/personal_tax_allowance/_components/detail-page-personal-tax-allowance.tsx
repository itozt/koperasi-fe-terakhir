import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { PersonalTaxAllowance } from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/types';

interface PersonalTaxAllowanceDetailProps {
  data: PersonalTaxAllowance;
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

const formatDate = (
  value: string | Date | null | undefined,
  locale = 'id-ID',
) => {
  if (!value) return '—';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return String(value);
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  }).format(d);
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

const PersonalTaxAllowanceDetailComponent: React.FC<
  PersonalTaxAllowanceDetailProps
> = ({ data }) => {
  const { t } = getTranslation();

  return (
    <div className='w-full'>
      <div className='rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 overflow-hidden'>
        {/* Header */}
        <header className='flex items-start justify-between gap-4 px-6 py-5 border-b border-gray-100 dark:border-gray-800'>
          <div className='space-y-1'>
            <h2 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100'>
              {t('personal_tax_allowance')} {t('detail')}
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              {t('code')}:{' '}
              <span className='font-medium text-gray-700 dark:text-gray-200'>
                {data.code ?? '—'}
              </span>
            </p>
          </div>
        </header>

        {/* Body */}
        <div className='px-6 py-6 space-y-8'>
          {/* Core info */}
          <Section title={t('general_information') || 'General'}>
            <FieldRow
              label={t('marital_status')}
              value={
                data.maritalStatus
                  ? `${data.maritalStatus.code} — ${data.maritalStatus.description}`
                  : data.marital_status_id || '—'
              }
            />
            <FieldRow
              label={t('dependents_count')}
              value={data.dependents_count ?? '—'}
            />
            <FieldRow
              label={t('annual_amount')}
              value={formatCurrency(data.annual_amount)}
            />
            <FieldRow
              label={t('monthly_amount')}
              value={formatCurrency(data.monthly_amount)}
            />
          </Section>

          {/* Dates */}
          <Section title={t('validity') || 'Validity'}>
            <FieldRow
              label={t('effective_date')}
              value={formatDate(data.effective_date)}
            />
            <FieldRow label={t('end_date')} value={formatDate(data.end_date)} />
          </Section>

          {/* Marital Status (expanded) */}
          {data.maritalStatus && (
            <Section title={t('marital_status') || 'Marital Status'}>
              <FieldRow
                label={t('category')}
                value={data.maritalStatus.category ?? '—'}
              />
              <FieldRow
                label={t('code')}
                value={data.maritalStatus.code ?? '—'}
              />
              <FieldRow
                label={t('description')}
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

export default PersonalTaxAllowanceDetailComponent;
