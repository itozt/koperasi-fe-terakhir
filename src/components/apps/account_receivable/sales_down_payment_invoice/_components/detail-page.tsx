'use client';

import {
  Banknote,
  Box,
  CalendarDays,
  FileText,
  Package,
  User,
} from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { GLInfoPanel } from '@/components/apps/account_receivable/_shared';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import type {
  GLAccountBreakdown,
  GLJournalInfo,
  GLStatus,
} from '@/helpers/utils/account_receivable/gl_integration';
import { SalesDownPaymentInvoiceDetail } from '@/helpers/utils/account_receivable/sales_down_payment_invoice';
import {
  formatCurrencyDisplay,
  formatQuantityDisplay,
} from '@/helpers/utils/common/sanitazion';

interface ISalesDownPaymentInvoiceDetail {
  data: SalesDownPaymentInvoiceDetail & {
    gl_journal?: GLJournalInfo;
    gl_account_breakdown?: GLAccountBreakdown[];
  };
}

const formatDateDisplay = (date: Date | null): string => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

const SalesDownPaymentInvoiceDetailComponent = ({
  data,
}: ISalesDownPaymentInvoiceDetail) => {
  const { t } = useTranslation();

  const readOnlyClass =
    'h-11 font-bold !text-stone-900 border-stone-200 bg-stone-50 read-only:cursor-default !opacity-100 dark:bg-stone-900/50 dark:border-stone-800 dark:!text-stone-100 transition-colors hover:border-orange-500';

  return (
    <div className='flex flex-1 flex-col gap-6 overflow-y-auto bg-stone-50/50 p-6 dark:bg-stone-900/10'>
      {/* 1. General Information Section */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <FileText className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            {t('form_ar_sales_invoice_down_payment_invoice_general_info')}
          </h3>
        </div>

        <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
          {/* Invoice Number */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_invoice_number')}
            </Label>
            <Input
              value={data.invoice_number}
              readOnly
              className={readOnlyClass}
            />
          </div>

          {/* Sales Order Code */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_sales_order_code')}
            </Label>
            <Input
              value={data.salesOrder.code}
              readOnly
              className={readOnlyClass}
            />
          </div>
        </div>
      </div>

      {/* 2. Important Dates Section */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <CalendarDays className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            {t('form_ar_sales_invoice_down_payment_invoice_important_dates')}
          </h3>
        </div>

        <div className='grid grid-cols-1 gap-5 md:grid-cols-3'>
          {/* Invoice Date */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_invoice_date')}
            </Label>
            <Input
              value={formatDateDisplay(data.invoice_date)}
              readOnly
              className={readOnlyClass}
            />
          </div>

          {/* Due Date */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_due_date')}
            </Label>
            <Input
              value={formatDateDisplay(data.due_date)}
              readOnly
              className={readOnlyClass}
            />
          </div>

          {/* Dispatched Date */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_dispatched_date')}
            </Label>
            <Input
              value={formatDateDisplay(data.dispatched_date)}
              readOnly
              className={readOnlyClass}
            />
          </div>
        </div>
      </div>

      {/* 3. Customer Information Section */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <User className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            {t('form_ar_sales_invoice_down_payment_invoice_customer_info')}
          </h3>
        </div>

        <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
          {/* Name */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_customer_name')}
            </Label>
            <Input
              value={data.salesOrder.customer.name}
              readOnly
              className={readOnlyClass}
            />
          </div>

          {/* Contact */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_phone_number')}
            </Label>
            <Input
              value={data.salesOrder.customer.contact_number}
              readOnly
              className={readOnlyClass}
            />
          </div>

          {/* Address */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_address')}
            </Label>
            <Input
              value={data.salesOrder.customer.address}
              readOnly
              className={readOnlyClass}
            />
          </div>

          {/* NPWP */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_npwp')}
            </Label>
            <Input
              value={data.salesOrder.customer.npwp}
              readOnly
              className={readOnlyClass}
            />
          </div>
        </div>
      </div>

      {/* 4. Payment Information Section */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <Box className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            {t('form_ar_sales_invoice_down_payment_invoice_payment_info')}
          </h3>
        </div>

        <div className='grid grid-cols-1 gap-5 md:grid-cols-3'>
          {/* Total Amount */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_total_amount')}
            </Label>
            <div className='flex h-11 items-center rounded-lg border border-stone-200 bg-stone-50 px-3 font-bold text-stone-900 dark:border-stone-800 dark:bg-stone-900/50 dark:text-stone-100'>
              {formatCurrencyDisplay(Number(data.total), data.currency_code)}
            </div>
          </div>

          {/* DP Paid Amount */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_dp_paid_amount')}
            </Label>
            <div className='flex h-11 items-center rounded-lg border border-stone-200 bg-stone-50 px-3 font-bold text-stone-900 dark:border-stone-800 dark:bg-stone-900/50 dark:text-stone-100'>
              {formatCurrencyDisplay(
                Number(data.dp_paid_amount),
                data.currency_code,
              )}
            </div>
          </div>

          {/* Remaining Payments */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t(
                'form_ar_sales_invoice_down_payment_invoice_remaining_payments',
              )}
            </Label>
            <div className='flex h-11 items-center rounded-lg border border-stone-200 bg-stone-50 px-3 font-bold text-stone-900 dark:border-stone-800 dark:bg-stone-900/50 dark:text-stone-100'>
              {formatCurrencyDisplay(
                Number(data.remaining_payments),
                data.currency_code,
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 5. GL Information Panel */}
      {(data.gl_journal || data.gl_journal_number) && (
        <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
          <GLInfoPanel
            glJournal={
              (data.gl_journal || {
                status:
                  (data.gl_journal_status?.toLowerCase() as GLStatus) ||
                  'not_posted',
                journal_code: data.gl_journal_number || '',
              }) as GLJournalInfo
            }
            accountBreakdown={data.gl_account_breakdown}
            onViewJournal={() => {
              // TODO: Implement navigation to GL journal detail
            }}
          />
        </div>
      )}

      {/* 6. Ordered Items */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <Package className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            {t('form_ar_sales_invoice_down_payment_invoice_ordered_items')}
          </h3>
        </div>

        <div className='overflow-hidden rounded-lg border border-stone-200 dark:border-stone-800'>
          <table className='w-full'>
            <thead className='bg-stone-50 text-xs font-bold uppercase tracking-wider text-stone-500 dark:bg-stone-900'>
              <tr>
                <th className='px-4 py-3 text-left'>S.NO</th>
                <th className='px-4 py-3 text-left'>ITEM</th>
                <th className='px-4 py-3 text-left'>UNIT</th>
                <th className='px-4 py-3 text-right'>QTY</th>
                <th className='px-4 py-3 text-right'>PRICE</th>
                <th className='px-4 py-3 text-right'>AMOUNT</th>
              </tr>
            </thead>
            <tbody className='divide-y divide-stone-100 dark:divide-stone-800'>
              {data.salesOrder.salesOrderDetails.map((detail, index) => (
                <tr
                  key={detail.pkid}
                  className='group hover:bg-stone-50 dark:hover:bg-stone-900/50'
                >
                  <td className='px-4 py-3 text-sm font-medium text-stone-500'>
                    {index + 1}
                  </td>
                  <td className='px-4 py-3 text-sm font-bold text-stone-900 dark:text-stone-100'>
                    {detail.item.name}
                  </td>
                  <td className='px-4 py-3 text-sm text-stone-600 dark:text-stone-400'>
                    {detail.item.unit?.symbol ?? ''}
                  </td>
                  <td className='px-4 py-3 text-right text-sm font-medium text-stone-900 dark:text-stone-100'>
                    {formatQuantityDisplay(detail.quantity)}
                  </td>
                  <td className='px-4 py-3 text-right text-sm font-medium text-stone-900 dark:text-stone-100'>
                    {formatCurrencyDisplay(
                      detail.price_per_item,
                      data.currency_code,
                    )}
                  </td>
                  <td className='px-4 py-3 text-right text-sm font-bold text-stone-900 dark:text-stone-100'>
                    {formatCurrencyDisplay(
                      detail.total_price,
                      data.currency_code,
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 7. Description */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <FileText className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            {t('form_ar_sales_invoice_down_payment_invoice_description')}
          </h3>
        </div>
        <Textarea
          value={data.description || '-'}
          readOnly
          className={`${readOnlyClass} min-h-[100px]`}
        />
      </div>

      {/* 8. Financial Summary */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <Banknote className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            {t('form_ar_sales_invoice_down_payment_invoice_financial_summary')}
          </h3>
        </div>

        <div className='flex flex-col gap-3 rounded-lg bg-stone-50 p-4 dark:bg-stone-900/30'>
          {/* Subtotal */}
          <div className='flex justify-between text-sm'>
            <span className='font-medium text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_sub_total')}
            </span>
            <span className='font-bold text-stone-900 dark:text-stone-100'>
              {formatCurrencyDisplay(
                Number(data.sub_total ?? 0),
                data.currency_code,
              )}
            </span>
          </div>

          {/* Tax */}
          <div className='flex justify-between text-sm'>
            <span className='font-medium text-stone-500'>
              {t('form_ar_sales_invoice_down_payment_invoice_tax')}
            </span>
            <span className='font-bold text-stone-900 dark:text-stone-100'>
              {formatCurrencyDisplay(
                Number(data.salesOrder.tax ?? 0),
                data.currency_code,
              )}
            </span>
          </div>

          {/* Discount */}
          {Number(data.salesOrder.discount_amount) > 0 && (
            <div className='flex justify-between text-sm'>
              <span className='font-medium text-stone-500'>
                {t('form_ar_sales_invoice_down_payment_invoice_discount')}
              </span>
              <span className='font-bold text-red-600 dark:text-red-400'>
                -{' '}
                {formatCurrencyDisplay(
                  Number(data.salesOrder.discount_amount),
                  data.currency_code,
                )}
              </span>
            </div>
          )}

          {/* Delivery Cost */}
          {Number(data.salesOrder.delivery_cost) > 0 && (
            <div className='flex justify-between text-sm'>
              <span className='font-medium text-stone-500'>
                {t('form_ar_sales_invoice_down_payment_invoice_delivery_cost')}
              </span>
              <span className='font-bold text-stone-900 dark:text-stone-100'>
                {formatCurrencyDisplay(
                  Number(data.salesOrder.delivery_cost),
                  data.currency_code,
                )}
              </span>
            </div>
          )}

          <div className='my-1 border-t border-dashed border-stone-200 dark:border-stone-700' />

          {/* Grand Total */}
          <div className='flex items-center justify-between text-base'>
            <span className='font-bold text-stone-900 dark:text-stone-100'>
              {t('form_ar_sales_invoice_down_payment_invoice_grand_total')}
            </span>
            <span className='text-xl font-bold text-orange-600 dark:text-orange-500'>
              {formatCurrencyDisplay(
                Number(data.total ?? 0),
                data.currency_code,
              )}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesDownPaymentInvoiceDetailComponent;
