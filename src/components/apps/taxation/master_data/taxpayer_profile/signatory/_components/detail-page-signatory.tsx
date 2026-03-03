import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { SignatoryRow } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/types';

interface SignatoryDetailProps {
  data: SignatoryRow;
}

// --- small helpers ---------------------------------------------------------
// currency not used for signatory, keep only date formatter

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

const SignatoryDetailComponent: React.FC<SignatoryDetailProps> = ({ data }) => {
  const { t } = getTranslation();

  return (
    <div className='w-full'>
      <div className='rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 overflow-hidden'>
        {/* Header */}
        <header className='flex items-start justify-between gap-4 px-6 py-5 border-b border-gray-100 dark:border-gray-800'>
          <div className='space-y-1'>
            <h2 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100'>
              {t('signatory')} {t('detail')}
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              ID:{' '}
              <span className='font-medium text-gray-700 dark:text-gray-200'>
                {data.id}
              </span>
            </p>
          </div>
        </header>

        {/* Body */}
        <div className='px-6 py-6 space-y-8'>
          {/* Core info */}
          <Section title={t('general_information') || 'General'}>
            <FieldRow
              label='Taxpayer'
              value={
                data.taxpayer
                  ? `${data.taxpayer.company_name} — ${data.taxpayer.tax_number}`
                  : data.taxpayer_id || '—'
              }
            />
            <FieldRow label='Tax ID' value={data.tax_id || '—'} />
            <FieldRow
              label='Global Signatory'
              value={
                data.global_signatory
                  ? `${data.global_signatory.name} ${
                      data.global_signatory.position
                        ? '— ' + data.global_signatory.position
                        : ''
                    }`
                  : data.global_signatory_id || '—'
              }
            />
          </Section>

          {/* Global Signatory (expanded) */}
          {data.global_signatory && (
            <Section title={t('signatory') || 'Signatory'}>
              <FieldRow
                label={t('name') || 'Name'}
                value={data.global_signatory.name}
              />
              <FieldRow
                label={t('position') || 'Position'}
                value={data.global_signatory.position || '—'}
              />
              <FieldRow
                label='NPWP'
                value={data.global_signatory.npwp || '—'}
              />
              <FieldRow
                label='National ID'
                value={data.global_signatory.national_id || '—'}
              />
              <FieldRow
                label={t('effective_date')}
                value={formatDate(data.global_signatory.effective_date)}
              />
              <FieldRow
                label={t('end_date')}
                value={formatDate(data.global_signatory.end_date || null)}
              />
            </Section>
          )}
        </div>
      </div>
    </div>
  );
};

export default SignatoryDetailComponent;
