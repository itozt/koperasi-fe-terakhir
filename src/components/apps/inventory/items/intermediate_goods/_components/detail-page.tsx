'use client';

import { Package } from 'lucide-react';
import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';

import { ItemDetail } from '@/helpers/utils/inventory/item/item';

interface IIntermediateGoodsDetail {
 data: ItemDetail;
}

const formatCurrencyDisplay = (value: number, currencyCode: string): string => {
 if (isNaN(value)) return '-';
 return `${currencyCode} ${value.toLocaleString('id-ID', {
 minimumFractionDigits: 2,
 maximumFractionDigits: 2,
 })}`;
};

const formatDateDisplay = (date: string | null): string => {
 if (!date) return '-';
 return new Date(date).toLocaleDateString('id-ID', {
 year: 'numeric',
 month: '2-digit',
 day: '2-digit',
 });
};

const formatNumberDisplay = (value: number | null): string => {
 if (value === null || isNaN(value)) return '-';
 return parseFloat(value.toString()).toString(); // Ensure no trailing zeros
};

const formatDimensionsDisplay = (dimensions: string | null): string => {
 if (!dimensions) return '-';
 return dimensions
 .split('x')
 .map(dim => {
 const num = parseFloat(dim);
 return isNaN(num) ? dim : num.toString();
 })
 .join('x');
};

const IntermediateGoodsDetailComponent = ({
 data,
}: IIntermediateGoodsDetail) => {
 const { t } = getTranslation();
 const {
 currency_code,
 name,
 purchase_price,
 selling_price,
 description,
 sku,
 barcode,
 weight,
 dimensions,
 tax,
 item_category,
 created_date,
 updated_date,
 } = data || {};

 // For flat responses where nested objects might be missing
 const category = item_category;
 const unit = (data as ItemDetail & { unit?: { name: string; code: string } })
 ?.unit;

 return (
 <div className='h-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-white px-0 pb-10 shadow-sm dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)]'>
 {/* Header Info */}
 <div className='mb-8 border-b border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-8 py-6 dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)]'>
 <div className='flex items-center gap-4'>
 <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--add-save-button)]/10 border border-[var(--add-save-button)]/20 text-[var(--add-save-button)] dark:text-[var(--add-save-button)]'>
 <Package className='h-6 w-6' />
 </div>
 <div>
 <h1 className='text-xl font-bold text-[var(--font-teks-tebal)]'>
 {name || '-'}
 </h1>
 <p className='text-sm font-mono font-medium text-[var(--font-teks-tipis)]'>
 {data?.code || data?.pkid || '-'}
 </p>
 </div>
 </div>
 </div>

 <div className='space-y-10 px-8'>
 {/* General Information */}
 <div className='flex flex-col gap-6'>
 <div className='flex items-center gap-3'>
 <div className='h-4 w-1 rounded-full bg-[var(--add-save-button)]' />
 <h2 className='text-lg font-bold text-[var(--font-teks-tebal)]'>
 {t('intermediate_good_detail_general')}
 </h2>
 <div className='h-px flex-1 bg-[var(--background-tabel)]' />
 </div>

 <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('intermediate_good_col_name')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {name || '-'}
 </div>
 </div>

 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('intermediate_good_col_sku')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {sku || '-'}
 </div>
 </div>

 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('intermediate_good_col_barcode')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-mono font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {barcode || '-'}
 </div>
 </div>

 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('intermediate_good_col_weight')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {formatNumberDisplay(weight)} {unit?.code || ''}
 </div>
 </div>

 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('intermediate_good_col_dimensions')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {formatDimensionsDisplay(dimensions)}
 </div>
 </div>

 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('intermediate_good_col_status')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {data?.status || '-'}
 </div>
 </div>
 </div>
 </div>

 {/* Pricing & Tax */}
 <div className='flex flex-col gap-6'>
 <div className='flex items-center gap-3'>
 <div className='h-4 w-1 rounded-full bg-[var(--add-save-button)]' />
 <h2 className='text-lg font-bold text-[var(--font-teks-tebal)]'>
 {t('intermediate_good_pricing_tax')}
 </h2>
 <div className='h-px flex-1 bg-[var(--background-tabel)]' />
 </div>

 <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('intermediate_good_col_purchase_price')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-mono font-semibold text-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--add-save-button)]'>
 {formatCurrencyDisplay(
 Number(purchase_price),
 currency_code || 'IDR',
 )}
 </div>
 </div>

 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('intermediate_good_col_selling_price')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-mono font-semibold text-green-600 dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-green-400'>
 {formatCurrencyDisplay(
 Number(selling_price),
 currency_code || 'IDR',
 )}
 </div>
 </div>

 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('intermediate_good_col_tax')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {tax?.name || data?.tax_pkid || '-'}
 </div>
 </div>
 </div>
 </div>

 {/* Description Section */}
 <div className='flex flex-col gap-6'>
 <div className='flex items-center gap-3'>
 <div className='h-4 w-1 rounded-full bg-[var(--add-save-button)]' />
 <h2 className='text-lg font-bold text-[var(--font-teks-tebal)]'>
 {t('intermediate_good_col_description')}
 </h2>
 <div className='h-px flex-1 bg-[var(--background-tabel)]' />
 </div>

 <div className='w-full rounded-2xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] p-6 dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)]'>
 <p className='text-sm leading-relaxed text-[var(--font-teks-standar)] whitespace-pre-wrap'>
 {description || t('no_description')}
 </p>
 </div>
 </div>

 {/* Category & Unit (if available) */}
 {(category || unit) && (
 <div className='flex flex-col gap-6'>
 <div className='flex items-center gap-3'>
 <div className='h-4 w-1 rounded-full bg-[var(--add-save-button)]' />
 <h2 className='text-lg font-bold text-[var(--font-teks-tebal)]'>
 {t('intermediate_good_meta_info')}
 </h2>
 <div className='h-px flex-1 bg-[var(--background-tabel)]' />
 </div>

 <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
 {category && (
 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('intermediate_good_col_type')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {category.name || '-'}
 </div>
 </div>
 )}
 {unit && (
 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('intermediate_good_col_unit')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {unit.name || unit.code || '-'}
 </div>
 </div>
 )}
 </div>
 </div>
 )}

 {/* Audit Info */}
 <div className='grid grid-cols-1 md:grid-cols-2 gap-6 pt-4'>
 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('created_at')}
 </label>
 <p className='text-xs font-medium text-[var(--font-teks-tipis)] uppercase'>
 {formatDateDisplay(created_date)}
 </p>
 </div>
 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('updated_at')}
 </label>
 <p className='text-xs font-medium text-[var(--font-teks-tipis)] uppercase'>
 {formatDateDisplay(updated_date)}
 </p>
 </div>
 </div>
 </div>
 </div>
 );
};

export default IntermediateGoodsDetailComponent;
