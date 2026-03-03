import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/types';

interface TaxOfficeDetailProps {
  data: TaxOffice;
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

const TaxOfficeDetailComponent: React.FC<TaxOfficeDetailProps> = ({ data }) => {
  const { t } = getTranslation();

  return (
    <div className='w-full'>
      <div className='rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 overflow-hidden'>
        {/* Header */}
        <header className='flex items-start justify-between gap-4 px-6 py-5 border-b border-gray-100 dark:border-gray-800'>
          <div className='space-y-1'>
            <h2 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100'>
              {t('tax_office')} {t('detail')}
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
              label={t('office_type')}
              value={data.office_type ?? '—'}
            />
            <FieldRow
              label={t('parent_office_code')}
              value={data.parent_office_code ?? '—'}
            />
            <FieldRow
              label={t('head_office')}
              value={data.is_head_office ? t('yes') : t('no')}
            />
          </Section>

          <Section title={t('address_information') || 'Address'}>
            <FieldRow label={t('address')} value={data.address ?? '—'} />
            <FieldRow label={t('city')} value={data.city ?? '—'} />
            <FieldRow
              label={t('state_province')}
              value={data.state_province ?? '—'}
            />
            <FieldRow
              label={t('postal_code')}
              value={data.postal_code ?? '—'}
            />
            <FieldRow label={t('phone')} value={data.phone ?? '—'} />
            <FieldRow label={t('email')} value={data.email ?? '—'} />
          </Section>
        </div>
      </div>
    </div>
  );
};

export default TaxOfficeDetailComponent;
