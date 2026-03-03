import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';

import type { InvoiceSerialNumberEntity } from '../component-vat-serial-number-list-detail';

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

const DetailInvoiceSerialNumber: React.FC<{
  data: InvoiceSerialNumberEntity;
}> = ({ data }) => {
  const { t } = getTranslation();
  const formatDate = (val: unknown) => {
    if (!val) return '—';
    try {
      if (val instanceof Date) return val.toISOString().substring(0, 10);
      const s = String(val);
      if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.substring(0, 10);
      const d = new Date(s);
      if (!isNaN(d.getTime())) return d.toISOString().substring(0, 10);
      return s;
    } catch {
      return String(val);
    }
  };

  const badgeColor =
    data.status === 'AVAILABLE'
      ? 'bg-sky-100 text-sky-800'
      : data.status === 'RESERVED'
        ? 'bg-amber-100 text-amber-800'
        : data.status === 'USED'
          ? 'bg-emerald-100 text-emerald-800'
          : 'bg-rose-100 text-rose-800';

  return (
    <div className='w-full'>
      <div className='rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 overflow-hidden'>
        <header className='flex items-start justify-between gap-4 px-6 py-5 border-b border-gray-100 dark:border-gray-800'>
          <div className='space-y-1'>
            <h2 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100'>
              {t('invoice_serial_numbers') || 'Invoice Serial Number'}{' '}
              {t('detail')}
            </h2>
            <span
              className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${badgeColor}`}
            >
              {data.status}
            </span>
          </div>
        </header>
        <div className='px-6 py-6 space-y-8'>
          <Section title={t('general_information') || 'General'}>
            <FieldRow
              label={t('range') || 'Range'}
              value={
                data.range
                  ? `${data.range.start_serial || ''} — ${
                      data.range.end_serial || ''
                    }`
                  : data.range_id
              }
            />
            <FieldRow
              label={t('serial_number') || 'Serial Number'}
              value={data.serial_number}
            />
            <FieldRow
              label={t('reserved_at') || 'Reserved At'}
              value={formatDate(data.reserved_at)}
            />
            <FieldRow
              label={t('used_at') || 'Used At'}
              value={formatDate(data.used_at)}
            />
            <FieldRow
              label={t('invoice') || 'Invoice'}
              value={
                data.invoice_id
                  ? data.invoice_id
                  : data.range?.taxpayer?.company_name
                    ? '—'
                    : '—'
              }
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

export default DetailInvoiceSerialNumber;
