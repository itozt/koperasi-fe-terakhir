import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';

import { ItemDetail } from '@/helpers/utils/inventory/item/item';

interface IRawMaterialDetail {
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

const formatDimensionsDisplay = (
 dimensions: string | number | null,
): string => {
 if (dimensions === null || dimensions === undefined) return '-';
 const dimStr = dimensions.toString();
 if (dimStr === '') return '-';

 return dimStr
 .split('x')
 .map(dim => {
 const num = parseFloat(dim);
 return isNaN(num) ? dim : num.toString();
 })
 .join('x');
};

const RawMaterialDetailComponent = ({ data }: IRawMaterialDetail) => {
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
 currency,
 tax,
 item_category,
 created_date,
 updated_date,
 } = data;

 const unit = data?.unit;

 return (
 <div className='h-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-white px-0 pb-10 shadow-sm dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)]'>
 <div className='mb-5 px-5 pt-8'>
 <h2 className='mb-6 text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('raw_material_detail_general')}
 </h2>
 <div className='mb-6 flex flex-col gap-6 md:flex-row md:items-center'>
 <div className='w-full'>
 <label
 htmlFor='name'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('raw_material_col_name')}
 </label>
 <input
 id='name'
 name='name'
 type='text'
 placeholder={t('raw_material_name_placeholder')}
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)] dark:placeholder:text-[var(--font-teks-tipis)]'
 value={name || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 <div className='w-full'>
 <label
 htmlFor='sku'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('raw_material_sku')}
 </label>
 <input
 id='sku'
 name='sku'
 type='text'
 placeholder={t('raw_material_sku_placeholder')}
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)] dark:placeholder:text-[var(--font-teks-tipis)]'
 value={sku || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 </div>

 <div className='mb-6 flex flex-col gap-6 md:flex-row md:items-center'>
 <div className='w-full'>
 <label
 htmlFor='purchase_price'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('raw_material_col_purchase_price')}
 </label>
 <input
 id='purchase_price'
 name='purchase_price'
 type='text'
 placeholder={t('raw_material_purchase_price_placeholder')}
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)] dark:placeholder:text-[var(--font-teks-tipis)]'
 value={formatCurrencyDisplay(
 Number(purchase_price),
 currency_code || 'IDR',
 )}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 <div className='w-full'>
 <label
 htmlFor='selling_price'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('raw_material_col_selling_price')}
 </label>
 <input
 id='selling_price'
 name='selling_price'
 type='text'
 placeholder={t('raw_material_selling_price_placeholder')}
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)] dark:placeholder:text-[var(--font-teks-tipis)]'
 value={formatCurrencyDisplay(
 Number(selling_price),
 currency_code || 'IDR',
 )}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 </div>

 <div className='mb-6 flex flex-col gap-6 md:flex-row md:items-center'>
 <div className='w-full'>
 <label
 htmlFor='barcode'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('raw_material_barcode')}
 </label>
 <input
 id='barcode'
 name='barcode'
 type='text'
 placeholder={t('raw_material_barcode_placeholder')}
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)] dark:placeholder:text-[var(--font-teks-tipis)]'
 value={barcode || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 <div className='w-full'>
 <label
 htmlFor='weight'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('raw_material_weight')}
 </label>
 <input
 id='weight'
 name='weight'
 type='text'
 placeholder={t('raw_material_weight_placeholder')}
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)] dark:placeholder:text-[var(--font-teks-tipis)]'
 value={formatNumberDisplay(weight)}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 <div className='w-full'>
 <label
 htmlFor='dimensions'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('raw_material_dimensions')}
 </label>
 <input
 id='dimensions'
 name='dimensions'
 type='text'
 placeholder={t('raw_material_dimensions_placeholder')}
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)] dark:placeholder:text-[var(--font-teks-tipis)]'
 value={formatDimensionsDisplay(dimensions)}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 </div>

 <div className='mb-6 flex flex-col gap-6 md:flex-row md:items-center'>
 <div className='w-full'>
 <label
 htmlFor='created_date'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('registration_date')}
 </label>
 <input
 id='created_date'
 name='created_date'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={formatDateDisplay(created_date)}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 <div className='w-full'>
 <label
 htmlFor='updated_date'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('updated_date')}
 </label>
 <input
 id='updated_date'
 name='updated_date'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={formatDateDisplay(updated_date)}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 </div>

 <div className='mb-6'>
 <label
 htmlFor='description'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('raw_material_col_description')}
 </label>
 <textarea
 id='description'
 name='description'
 rows={3}
 className='w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] p-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={description || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 </div>

 {/* Flat data fallbacks if nested objects are missing */}
 {!item_category && data?.item_category_pkid && (
 <div className='mb-5 px-5'>
 <h2 className='mb-4 text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('item_category')}
 </h2>
 <div className='mb-5 flex flex-col gap-6 md:flex-row md:items-center'>
 <div className='w-full'>
 <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {t('category_name')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {data?.item_category_pkid}
 </div>
 </div>
 </div>
 </div>
 )}

 {!tax && data?.tax_pkid && (
 <div className='mb-5 px-5'>
 <h2 className='mb-4 text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('raw_material_tax')}
 </h2>
 <div className='mb-5 flex flex-col gap-6 md:flex-row md:items-center'>
 <div className='w-full'>
 <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {t('tax_name')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {data?.tax_pkid}
 </div>
 </div>
 </div>
 </div>
 )}

 {!unit && data?.unit_pkid && (
 <div className='mb-5 px-5'>
 <h2 className='mb-4 text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('raw_material_col_unit')}
 </h2>
 <div className='mb-5 flex flex-col gap-6 md:flex-row md:items-center'>
 <div className='w-full'>
 <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {t('unit_pkid')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {data?.unit_pkid}
 </div>
 </div>
 </div>
 </div>
 )}

 {!currency && currency_code && (
 <div className='mb-5 px-5'>
 <h2 className='mb-4 text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('raw_material_col_currency')}
 </h2>
 <div className='mb-5 flex flex-col gap-6 md:flex-row md:items-center'>
 <div className='w-full'>
 <label className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {t('currency_code')}
 </label>
 <div className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 flex items-center text-sm font-medium text-[var(--font-teks-tebal)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'>
 {currency_code}
 </div>
 </div>
 </div>
 </div>
 )}

 {item_category && (
 <div className='mb-5 px-5'>
 <h2 className='mb-4 text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('item_category')}
 </h2>
 <div className='mb-5 flex flex-col gap-6 md:flex-row md:items-center'>
 <div className='w-full'>
 <label
 htmlFor='item_category_name'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('category_name')}
 </label>
 <input
 id='item_category_name'
 name='item_category_name'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={item_category.name}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 <div className='w-full'>
 <label
 htmlFor='item_category_description'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('category_description')}
 </label>
 <input
 id='item_category_description'
 name='item_category_description'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={item_category.description || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 </div>
 </div>
 )}

 {unit && (
 <div className='mb-5 px-5'>
 <h2 className='mb-4 text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('raw_material_col_unit')}
 </h2>
 <div className='mb-5 flex flex-col gap-6 md:flex-row md:items-center'>
 <div className='w-full'>
 <label
 htmlFor='unit_code'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('unit_code')}
 </label>
 <input
 id='unit_code'
 name='unit_code'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={unit.code}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 <div className='w-full'>
 <label
 htmlFor='unit_name'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('unit_name')}
 </label>
 <input
 id='unit_name'
 name='unit_name'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={unit.name || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 <div className='w-full'>
 <label
 htmlFor='unit_symbol'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('unit_symbol')}
 </label>
 <input
 id='unit_symbol'
 name='unit_symbol'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={unit.symbol || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 </div>
 </div>
 )}

 {currency && (
 <div className='mb-5 px-5'>
 <h2 className='mb-4 text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('raw_material_col_currency')}
 </h2>
 <div className='mb-5 flex flex-col gap-6 md:flex-row md:items-center'>
 <div className='w-full'>
 <label
 htmlFor='currency_code'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('currency_code')}
 </label>
 <input
 id='currency_code'
 name='currency_code'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={currency.code}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 <div className='w-full'>
 <label
 htmlFor='currency_name'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('currency_name')}
 </label>
 <input
 id='currency_name'
 name='currency_name'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={currency.name || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 <div className='w-full'>
 <label
 htmlFor='currency_symbol'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('currency_symbol')}
 </label>
 <input
 id='currency_symbol'
 name='currency_symbol'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={currency.symbol || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 </div>
 </div>
 )}

 {tax && (
 <div className='mb-5 px-5'>
 <h2 className='mb-4 text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('raw_material_tax')}
 </h2>
 <div className='mb-5 flex flex-col gap-6 md:flex-row md:items-center'>
 <div className='w-full'>
 <label
 htmlFor='tax_code'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('tax_code')}
 </label>
 <input
 id='tax_code'
 name='tax_code'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={tax.code || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 <div className='w-full'>
 <label
 htmlFor='tax_name'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('tax_name')}
 </label>
 <input
 id='tax_name'
 name='tax_name'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={tax.name || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 <div className='w-full'>
 <label
 htmlFor='tax_rate'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('tax_rate')}
 </label>
 <input
 id='tax_rate'
 name='tax_rate'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={tax.rate || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 </div>
 <div className='w-full'>
 <label
 htmlFor='tax_description'
 className='mb-2 block text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('tax_description')}
 </label>
 <input
 id='tax_description'
 name='tax_description'
 type='text'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 value={tax.description || '-'}
 disabled
 style={{ cursor: 'not-allowed' }}
 />
 </div>
 </div>
 )}
 </div>
 );
};

export default RawMaterialDetailComponent;
