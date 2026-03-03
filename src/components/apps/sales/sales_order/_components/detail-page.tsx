'use client';

import { format } from 'date-fns';
import { Banknote, Box, CalendarDays, FileText, Package } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { WarehouseCombobox } from '@/components/apps/inventory/master_data/warehouse/_components/WarehouseCombobox';
import { CustomerCombobox } from '@/components/apps/sales/sales_customer/_components/CustomerCombobox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import { SalesOrderProperty } from '@/helpers/utils/sales/sales';

import SalesOrderDetailDataComponent from './item-sales-order';

interface ISalesOrderProperty {
  data: SalesOrderProperty;
}

const SalesOrderDetailComponent = ({ data }: ISalesOrderProperty) => {
  const { t } = useTranslation();

  const readOnlyClass =
    'h-11 font-bold !text-stone-900 border-stone-200 bg-stone-50 read-only:cursor-default !opacity-100 dark:bg-stone-900/50 dark:border-stone-800 dark:!text-stone-100 transition-colors hover:border-orange-500';

  const disabledComboboxClass =
    '!opacity-100 !text-stone-900 dark:!text-stone-100 pointer-events-none';

  return (
    <div className='flex flex-1 flex-col gap-6 overflow-y-auto bg-stone-50/50 p-6 dark:bg-stone-900/10'>
      {/* 1. Basic Information Section */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <FileText className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            {t('basic_information')}
          </h3>
        </div>

        <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
          {/* Customer */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('customer')}
            </Label>
            <div className='pointer-events-none'>
              <CustomerCombobox
                value={data.customer_pkid}
                onChange={() => {}}
                disabled
                className={disabledComboboxClass}
              />
            </div>
          </div>

          {/* Warehouse */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('warehouse')}
            </Label>
            <div className='pointer-events-none'>
              <WarehouseCombobox
                value={data.warehouse_pkid || null}
                onChange={() => {}}
                disabled
                className={disabledComboboxClass}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. Order Timeline Section */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <CalendarDays className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            Order Timeline
          </h3>
        </div>

        <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
          {/* Order Date */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('order_date')}
            </Label>
            <Input
              value={
                data.order_date
                  ? format(new Date(data.order_date), 'dd MMMM yyyy')
                  : '-'
              }
              readOnly
              className={readOnlyClass}
            />
          </div>

          {/* Delivery Date */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('delivery_date')}
            </Label>
            <Input
              value={
                data.delivery_date
                  ? format(new Date(data.delivery_date), 'dd MMMM yyyy')
                  : '-'
              }
              readOnly
              className={readOnlyClass}
            />
          </div>
        </div>
      </div>

      {/* 3. Statuses Section */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <Box className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            Statuses
          </h3>
        </div>

        <div className='grid grid-cols-1 gap-5 md:grid-cols-3'>
          {/* Order Status */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              Order Status
            </Label>
            <div className='flex h-11 items-center rounded-lg border border-stone-200 bg-stone-50 px-3 font-bold text-stone-900 dark:border-stone-800 dark:bg-stone-900/50 dark:text-stone-100'>
              {data.status || '-'}
            </div>
          </div>

          {/* Delivery Status */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              Delivery Status
            </Label>
            <div className='flex h-11 items-center rounded-lg border border-stone-200 bg-stone-50 px-3 font-bold text-stone-900 dark:border-stone-800 dark:bg-stone-900/50 dark:text-stone-100'>
              {data.delivery_status || '-'}
            </div>
          </div>

          {/* Payment Status */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              Payment Status
            </Label>
            <div className='flex h-11 items-center rounded-lg border border-stone-200 bg-stone-50 px-3 font-bold text-stone-900 dark:border-stone-800 dark:bg-stone-900/50 dark:text-stone-100'>
              {data.payment_status || '-'}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Description */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <FileText className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            {t('description')}
          </h3>
        </div>
        <Textarea
          value={data.description || '-'}
          readOnly
          className={`${readOnlyClass} min-h-[100px]`}
        />
      </div>

      {/* 5. Ordered Items Section */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <Package className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            Ordered Items
          </h3>
        </div>

        <div className='space-y-0'>
          {data.salesOrderDetails.map((item, index) => (
            <SalesOrderDetailDataComponent
              key={index}
              description={item.description}
              quantity={item.quantity}
              item_pkid={item.item_pkid}
              index={index}
              length={data.salesOrderDetails.length}
              unit={item.unit || ''}
              itemName={item.item?.name as string}
              isDelete={false}
            />
          ))}
        </div>
      </div>

      {/* 6. Financials Section */}
      <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
        <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
            <Banknote className='h-4 w-4' />
          </div>
          <h3 className='font-bold text-stone-900 dark:text-stone-100'>
            Financial Summary
          </h3>
        </div>

        <div className='flex flex-col gap-3 rounded-lg bg-stone-50 p-4 dark:bg-stone-900/30'>
          {/* Subtotal (Calculated roughly) */}
          <div className='flex justify-between text-sm'>
            <span className='font-medium text-stone-500'>Subtotal</span>
            <span className='font-bold text-stone-900 dark:text-stone-100'>
              {new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: data.currency_code || 'IDR',
              }).format(
                Number(data.total_amount || 0) -
                  Number(data.tax || 0) -
                  Number(data.delivery_cost || 0) +
                  Number(data.discount_amount || 0),
              )}
            </span>
          </div>

          {/* Discount */}
          {Number(data.discount_amount) > 0 && (
            <div className='flex justify-between text-sm'>
              <span className='font-medium text-stone-500'>
                Discount
                {Number(data.discount_percentage) > 0 &&
                  ` (${data.discount_percentage}%)`}
              </span>
              <span className='font-bold text-red-600 dark:text-red-400'>
                -{' '}
                {new Intl.NumberFormat('id-ID', {
                  style: 'currency',
                  currency: data.currency_code || 'IDR',
                }).format(Number(data.discount_amount))}
              </span>
            </div>
          )}

          {/* Tax */}
          {Number(data.tax) > 0 && (
            <div className='flex justify-between text-sm'>
              <span className='font-medium text-stone-500'>Tax</span>
              <span className='font-bold text-stone-900 dark:text-stone-100'>
                {new Intl.NumberFormat('id-ID', {
                  style: 'currency',
                  currency: data.currency_code || 'IDR',
                }).format(Number(data.tax))}
              </span>
            </div>
          )}

          {/* Delivery Cost */}
          {Number(data.delivery_cost) > 0 && (
            <div className='flex justify-between text-sm'>
              <span className='font-medium text-stone-500'>Delivery Cost</span>
              <span className='font-bold text-stone-900 dark:text-stone-100'>
                {new Intl.NumberFormat('id-ID', {
                  style: 'currency',
                  currency: data.currency_code || 'IDR',
                }).format(Number(data.delivery_cost))}
              </span>
            </div>
          )}

          <div className='my-1 border-t border-dashed border-stone-200 dark:border-stone-700' />

          {/* Grand Total */}
          <div className='flex items-center justify-between text-base'>
            <span className='font-bold text-stone-900 dark:text-stone-100'>
              Grand Total
            </span>
            <span className='text-xl font-bold text-orange-600 dark:text-orange-500'>
              {new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: data.currency_code || 'IDR',
              }).format(Number(data.total_amount || 0))}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesOrderDetailComponent;
