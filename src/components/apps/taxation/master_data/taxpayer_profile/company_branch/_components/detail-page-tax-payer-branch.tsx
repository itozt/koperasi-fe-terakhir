import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/types';

interface TaxpayerBranchDetailProps {
  data: TaxpayerBranch;
}

// --- small helpers ---------------------------------------------------------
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

const TaxpayerBranchDetailComponent: React.FC<TaxpayerBranchDetailProps> = ({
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
              {t('branch')} {t('detail')}
            </h2>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              {t('branch_code')}:{' '}
              <span className='font-medium'>{data.branch_code}</span>
            </p>
          </div>
        </header>
        <div className='px-6 py-6 space-y-8'>
          <Section title={t('general_information') || 'General'}>
            <FieldRow label={t('branch_name')} value={data.branch_name} />
            <FieldRow
              label={t('taxpayer')}
              value={
                data.taxpayer
                  ? `${data.taxpayer.tax_number} — ${data.taxpayer.company_name}`
                  : data.taxpayer_id
              }
            />
            <FieldRow
              label={t('parent_branch')}
              value={
                data.parentBranch
                  ? `${data.parentBranch.branch_code} — ${data.parentBranch.branch_name}`
                  : data.parent_branch_id || '—'
              }
            />
            {/* <FieldRow
              label={t('branch_tax_id') || 'Branch Tax ID'}
              value={data.branch_tax_id}
            /> */}
            <FieldRow label='NPWP Branch' value={data.npwp_branch_number} />
            <FieldRow
              label='NPWP Valid'
              value={formatDate(data.npwp_valid_date)}
            />
          </Section>
          <Section title={t('address')}>
            <FieldRow label={t('address')} value={data.address} />
            <FieldRow label={t('city')} value={data.city} />
            <FieldRow label={t('state_province')} value={data.state_province} />
            <FieldRow label={t('postal_code')} value={data.postal_code} />
            <FieldRow
              label={t('tax_office')}
              value={
                data.taxOffice
                  ? `${data.taxOffice.code} — ${data.taxOffice.name}`
                  : data.tax_office_code
              }
            />
            <FieldRow
              label={t('status')}
              value={
                data.branchStatus
                  ? `${data.branchStatus.code} — ${data.branchStatus.description}`
                  : data.branch_status_id || '—'
              }
            />
          </Section>
          <Section title={t('contact') || 'Contact'}>
            <FieldRow label={t('phone') || 'Phone'} value={data.phone} />
            <FieldRow label='Email' value={data.email} />
          </Section>
          <Section title='VAT & Certificates'>
            <FieldRow label={t('is_pkp')} value={data.is_pkp ? 'Yes' : 'No'} />
            <FieldRow
              label={t('can_issue_tax_invoices')}
              value={data.can_issue_tax_invoices ? 'Yes' : 'No'}
            />
            <FieldRow
              label={t('reports_through_hq')}
              value={data.reports_through_hq ? 'Yes' : 'No'}
            />
            <FieldRow label='VAT Number' value={data.vat_number} />
            <FieldRow
              label='Cert Serial No'
              value={data.certificate_serial_number}
            />
            <FieldRow
              label='Cert Valid From'
              value={formatDate(data.certificate_valid_from)}
            />
            <FieldRow
              label='Cert Valid To'
              value={formatDate(data.certificate_valid_to)}
            />
            <FieldRow label='EFIN Code' value={data.efin_code} />
          </Section>
        </div>
      </div>
    </div>
  );
};

export default TaxpayerBranchDetailComponent;
