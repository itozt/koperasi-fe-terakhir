import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { DepositTypeCode } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/types';

interface DepositTypeCodeDetailProps {
  data: DepositTypeCode;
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

const DepositTypeCodeDetailComponent: React.FC<DepositTypeCodeDetailProps> = ({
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
              {t('deposit_type_code') || 'Deposit Type Code'} {t('detail')}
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
            <FieldRow label={t('code') || 'Code'} value={data.code} />
            <FieldRow label={t('name') || 'Name'} value={data.name} />
            <FieldRow
              label={t('description') || 'Description'}
              value={data.description || '—'}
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
        </div>
      </div>
    </div>
  );
};

export default DepositTypeCodeDetailComponent;
