import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxSetting } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/taxSettingTypes';

interface TaxSettingDetailProps {
  data: TaxSetting;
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

const TaxSettingDetailComponent: React.FC<TaxSettingDetailProps> = ({
  data,
}) => {
  const { t } = getTranslation();

  return (
    <div className='w-full'>
      <div className='rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 overflow-hidden'>
        <header className='flex items-start justify-between gap-4 px-6 py-5 border-b border-gray-100 dark:border-gray-800'>
          <div className='space-y-1'>
            <h2 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100'>
              {t('tax_setting') || 'Tax Setting'} {t('detail')}
            </h2>
          </div>
        </header>

        <div className='px-6 py-6 space-y-8'>
          <Section title={t('general_information') || 'General'}>
            <FieldRow
              label={t('taxpayer') || 'Taxpayer'}
              value={
                data.taxpayer
                  ? `${data.taxpayer.tax_number} — ${data.taxpayer.company_name}`
                  : data.taxpayer_id || '—'
              }
            />
            <FieldRow
              label={t('branch') || 'Branch'}
              value={
                data.branch
                  ? `${data.branch.branch_code} — ${data.branch.branch_name}`
                  : data.branch_id || '—'
              }
            />
            <FieldRow label={t('code') || 'Code'} value={data.code} />
            <FieldRow label={t('name') || 'Name'} value={data.name} />
            <FieldRow label={t('value') || 'Value'} value={data.value} />
            <FieldRow
              label={t('value_type') || 'Value Type'}
              value={data.value_type}
            />
            <FieldRow
              label={t('setting_scope') || 'Scope'}
              value={data.setting_scope}
            />
          </Section>

          <section className='space-y-2'>
            <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-200'>
              {t('notes') || 'Notes'}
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
export default TaxSettingDetailComponent;
