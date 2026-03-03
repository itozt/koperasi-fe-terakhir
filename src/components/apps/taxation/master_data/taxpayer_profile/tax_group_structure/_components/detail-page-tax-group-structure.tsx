/* eslint-disable simple-import-sort/imports */
import React from 'react';
import type { TaxGroupStructure } from '@/hooks/taxation/master_data/taxpayer_profile/tax_group_structure/types';
import { getTranslation } from '@/lib/lang/i18n';

interface TaxGroupStructureDetailProps {
  data: TaxGroupStructure;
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

const TaxGroupStructureDetailComponent: React.FC<
  TaxGroupStructureDetailProps
> = ({ data }) => {
  const { t } = getTranslation();

  const getTaxpayerLabel = (taxpayer?: {
    tax_number?: string | null;
    company_name?: string | null;
  }) => {
    if (!taxpayer) return '';
    const tax = taxpayer.tax_number || '';
    const name = taxpayer.company_name || '';
    const joined = [tax, name].filter(Boolean).join(' - ');
    return joined || '';
  };

  return (
    <div className='w-full'>
      <div className='rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 overflow-hidden'>
        <header className='flex items-start justify-between gap-4 px-6 py-5 border-b border-gray-100 dark:border-gray-800'>
          <div className='space-y-1'>
            <h2 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100'>
              {t('tax_group_structure') || 'Tax Group Structure'} {t('detail')}
            </h2>
          </div>
        </header>
        <div className='px-6 py-6 space-y-8'>
          <Section title={t('general_information') || 'General'}>
            <FieldRow
              label={t('parent_taxpayer') || 'Parent Taxpayer'}
              value={
                getTaxpayerLabel(data.parentTaxpayer) ||
                data.parent_taxpayer_id ||
                '—'
              }
            />
            <FieldRow
              label={t('child_taxpayer') || 'Child Taxpayer'}
              value={
                getTaxpayerLabel(data.childTaxpayer) ||
                data.child_taxpayer_id ||
                '—'
              }
            />
            <FieldRow
              label={t('group_relation_type') || 'Relation Type'}
              value={data.group_relation_type}
            />
            <FieldRow
              label={t('effective_date') || 'Effective Date'}
              value={data.effective_date}
            />
            <FieldRow
              label={t('end_date') || 'End Date'}
              value={data.end_date ?? '—'}
            />
          </Section>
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

export default TaxGroupStructureDetailComponent;
