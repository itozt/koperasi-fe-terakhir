import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { OutputTaxInvoiceEntity } from '@/hooks/taxation/vat/output_invoice/draft/types';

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

const statusBadge = (raw?: string | number | null, desc?: string) => {
  const code = raw == null ? '' : String(raw);
  const cls =
    code === 'DRAFT'
      ? 'bg-amber-100 text-amber-800'
      : code === 'POSTED'
        ? 'bg-emerald-100 text-emerald-800'
        : code === 'CANCELLED'
          ? 'bg-rose-100 text-rose-800'
          : 'bg-slate-100 text-slate-800';
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${cls}`}
      title={desc || code}
    >
      {code || '—'}
    </span>
  );
};

// Removed date & monetary helpers; minimal detail view no longer displays those fields.

const DetailOutputTaxInvoice: React.FC<{ data: OutputTaxInvoiceEntity }> = ({
  data,
}) => {
  const { t } = getTranslation();
  // Minimal relation typing (avoid any). These shapes are partial; only needed fields listed.
  interface RelatedARBase {
    code?: string;
    invoice_number?: string;
    invoice_date?: string;
    due_date?: string;
    sub_total?: number | string;
    total?: number | string;
    payment_status?: string;
    created_date?: string;
    salesOrder?: SalesOrder | null;
  }
  interface RelatedDP extends RelatedARBase {
    dp_percent?: number | string;
    dp_stage?: string;
    dp_paid_amount?: number | string;
    remaining_payments?: number | string;
  }
  interface SalesOrder {
    code?: string;
    order_date?: string;
    delivery_date?: string;
    status?: string;
    delivery_status?: string;
    payment_status?: string;
    total_amount?: number | string;
    discount_percentage?: number | string;
    discount_amount?: number | string;
    delivery_cost?: number | string;
    tax?: number | string;
    description?: string;
    customer?: Customer | null;
  }
  interface Customer {
    code?: string;
    name?: string;
    customer_type?: string;
    industry?: string;
    account_manager?: string;
    payment_terms?: string;
    npwp?: string;
    status?: boolean;
    address?: string;
    city?: string;
    email?: string;
    contact_number?: string;
  }

  const dp = (
    data as unknown as { relatedSalesDownPaymentInvoice?: { data?: RelatedDP } }
  ).relatedSalesDownPaymentInvoice?.data;
  const inv = (
    data as unknown as { relatedSalesInvoice?: { data?: RelatedARBase } }
  ).relatedSalesInvoice?.data;
  const rel = dp || inv;
  const so = rel?.salesOrder;
  const customer = so?.customer;

  const money = (v?: string | number | null) =>
    v == null || v === ''
      ? '—'
      : new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          minimumFractionDigits: 2,
        }).format(Number(v));
  const fmtDate = (v?: string | null) =>
    v ? new Date(v).toLocaleDateString('id-ID') : '—';

  return (
    <div className='w-full'>
      <div className='rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-900 overflow-hidden'>
        <header className='flex items-start justify-between gap-4 px-6 py-5 border-b border-gray-100 dark:border-gray-800'>
          <div className='space-y-1'>
            <h2 className='text-xl md:text-2xl font-bold text-gray-900 dark:text-gray-100'>
              {t('output_tax_invoices') || 'Output Tax Invoice'} {t('detail')}
            </h2>
            {statusBadge(
              // Prefer primitive upload_status; fallback to related info code.
              (typeof data.upload_status === 'string' && data.upload_status) ||
                data.upload_status_info?.code ||
                '',
              data.upload_status_info?.description,
            )}
          </div>
        </header>
        <div className='px-6 py-6 space-y-8'>
          <Section title={t('general_information') || 'General'}>
            <FieldRow
              label={t('invoice_number') || 'Invoice Number'}
              value={data.invoice_number}
            />
            <FieldRow
              label={t('status') || 'Status'}
              value={
                (typeof data.upload_status === 'string' &&
                  data.upload_status) ||
                data.upload_status_info?.code ||
                '—'
              }
            />
            <FieldRow label='Source System' value={data.source_system} />
            <FieldRow label='Source Type' value={data.source_entity_type} />
            <FieldRow label='Source Entity ID' value={data.source_entity_id} />
            <FieldRow label='Created By' value={data.created_by} />
            <FieldRow label='Created Date' value={fmtDate(data.created_date)} />
            <FieldRow label='Updated By' value={data.updated_by || '—'} />
            <FieldRow label='Updated Date' value={fmtDate(data.updated_date)} />
          </Section>
          <section className='space-y-2'>
            <h3 className='text-sm font-semibold text-gray-700 dark:text-gray-200'>
              {t('notes') || 'Notes'}
            </h3>
            <p className='text-sm md:text-base text-gray-900 dark:text-gray-100 whitespace-pre-line'>
              {data.notes ? String(data.notes) : '—'}
            </p>
          </section>
          {rel && (
            <Section title='Related AR Invoice'>
              <FieldRow
                label='AR Type'
                value={dp ? 'DOWN PAYMENT' : 'INVOICE'}
              />
              <FieldRow label='AR Code' value={rel.code} />
              <FieldRow label='AR Invoice Number' value={rel.invoice_number} />
              <FieldRow
                label='AR Invoice Date'
                value={fmtDate(rel.invoice_date)}
              />
              <FieldRow label='Due Date' value={fmtDate(rel.due_date)} />
              {dp && (
                <FieldRow label='DP Percent' value={dp.dp_percent + '%'} />
              )}
              {dp && <FieldRow label='DP Stage' value={dp.dp_stage} />}
              {dp && (
                <FieldRow
                  label='DP Paid Amount'
                  value={money(dp.dp_paid_amount)}
                />
              )}
              {dp && (
                <FieldRow
                  label='Remaining Payments'
                  value={money(dp.remaining_payments)}
                />
              )}
              <FieldRow label='Sub Total' value={money(rel.sub_total)} />
              <FieldRow label='Total' value={money(rel.total)} />
              <FieldRow
                label='Payment Status'
                value={rel.payment_status || '—'}
              />
              <FieldRow
                label='AR Created Date'
                value={fmtDate(rel.created_date)}
              />
            </Section>
          )}
          {so && (
            <Section title='Sales Order'>
              <FieldRow label='SO Code' value={so.code} />
              <FieldRow label='Order Date' value={fmtDate(so.order_date)} />
              <FieldRow
                label='Delivery Date'
                value={fmtDate(so.delivery_date)}
              />
              <FieldRow label='SO Status' value={so.status} />
              <FieldRow label='Delivery Status' value={so.delivery_status} />
              <FieldRow label='SO Payment Status' value={so.payment_status} />
              <FieldRow label='Total Amount' value={money(so.total_amount)} />
              <FieldRow label='Discount %' value={so.discount_percentage} />
              <FieldRow
                label='Discount Amount'
                value={money(so.discount_amount)}
              />
              <FieldRow label='Delivery Cost' value={money(so.delivery_cost)} />
              <FieldRow label='Tax Amount' value={money(so.tax)} />
              <FieldRow label='Description' value={so.description} />
            </Section>
          )}
          {customer && (
            <Section title='Customer'>
              <FieldRow label='Customer Code' value={customer.code} />
              <FieldRow label='Name' value={customer.name} />
              <FieldRow label='Type' value={customer.customer_type} />
              <FieldRow label='Industry' value={customer.industry} />
              <FieldRow
                label='Account Manager'
                value={customer.account_manager}
              />
              <FieldRow label='Payment Terms' value={customer.payment_terms} />
              <FieldRow label='NPWP' value={customer.npwp} />
              <FieldRow
                label='Status'
                value={customer.status ? 'Active' : 'Inactive'}
              />
              <FieldRow
                label='Address'
                value={`${customer.address || ''}, ${
                  customer.city || ''
                }`.replace(/,\s*$/, '')}
              />
              <FieldRow label='Email' value={customer.email} />
              <FieldRow label='Contact' value={customer.contact_number} />
            </Section>
          )}
        </div>
      </div>
    </div>
  );
};

export default DetailOutputTaxInvoice;
