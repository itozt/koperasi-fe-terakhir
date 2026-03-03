import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';

interface TaxTypeDetailProps {
  data: TaxType;
}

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

const TaxTypeDetailComponent: React.FC<TaxTypeDetailProps> = ({ data }) => {
  const { t } = getTranslation();

  return (
    <div className='w-full'>
      <div className='rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 overflow-hidden'>
        {/* Header */}
        <header className='flex items-start justify-between gap-4 px-6 py-5 border-b border-gray-100 dark:border-gray-800'>
          <div className='space-y-1'>
            <h2 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100'>
              {t('tax_type')} {t('detail')}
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
          <Section title={t('general_information') || 'General'}>
            <FieldRow label={t('name')} value={data.name ?? '—'} />
            <FieldRow
              label={t('description')}
              value={data.description ?? '—'}
            />
            <FieldRow
              label={t('return_type_id')}
              value={
                data.returnType
                  ? `${data.returnType.code} — ${data.returnType.description}`
                  : data.return_type_id || '—'
              }
            />
          </Section>

          {/* Return Type (expanded) */}
          {data.returnType && (
            <Section title={t('return_type') || 'Return Type'}>
              <FieldRow
                label={t('category')}
                value={data.returnType.category ?? '—'}
              />
              <FieldRow label={t('code')} value={data.returnType.code ?? '—'} />
              <FieldRow
                label={t('description')}
                value={data.returnType.description ?? '—'}
              />
            </Section>
          )}

          <Section title={t('deadlines') || 'Deadlines'}>
            <FieldRow
              label={t('reporting_period')}
              value={data.reporting_period ?? '—'}
            />
            <FieldRow
              label={t('filing_deadline_days')}
              value={data.filing_deadline_days ?? '—'}
            />
            <FieldRow
              label={t('payment_deadline_days')}
              value={data.payment_deadline_days ?? '—'}
            />
          </Section>

          <Section title={t('other_information') || 'Other'}>
            <FieldRow
              label={t('is_withholding')}
              value={data.is_withholding ? t('yes') : t('no')}
            />
            <FieldRow
              label={t('withholding_slip_format')}
              value={data.withholding_slip_format ?? '—'}
            />
            <FieldRow
              label={t('is_final')}
              value={data.is_final ? t('yes') : t('no')}
            />
          </Section>
        </div>
      </div>
    </div>
  );
};

export default TaxTypeDetailComponent;
