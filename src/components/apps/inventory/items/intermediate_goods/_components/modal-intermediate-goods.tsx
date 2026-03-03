'use client';
import { Dialog, Transition } from '@headlessui/react';
import axios from 'axios';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import ReactSelect from 'react-select';
import { toast } from 'sonner';

import { cn } from '@/lib/utils';
import { useGetAllCurrencyByDropdown } from '@/hooks/general_system/currency/useGetAllCurrencyByDropdown';
import { useGetAllTaxByDropdown } from '@/hooks/general_system/tax/useGetAllTaxByDropdown';
import { useCreateItem } from '@/hooks/inventory/items/item/useCreateItem';
import { useGetItemByPkid } from '@/hooks/inventory/items/item/useGetItemByPkid';
import { useUpdateItem } from '@/hooks/inventory/items/item/useUpdateItem';
import { useGetAllUnitByDropdown } from '@/hooks/inventory/master_data/unit/useGetAllUnitByDropdown';

import PriceInput from '@/components/commons/price-input';
import QuantityInput from '@/components/commons/quantity-input';
import { Button } from '@/components/ui/button';

import { IRootState } from '@/store';

import {
 ItemCreatePayload,
 itemInitialState,
 ItemProperty,
 itemStatusOptions,
 ItemUpdatePayload,
} from '@/helpers/utils/inventory/item/item';

interface IModalIntermediateGoodsProps {
 modal: boolean;
 modalEdit: boolean;
 setModal: (value: boolean) => void;
 setModalEdit: (value: boolean) => void;
 refetch: () => void;
}

interface SelectedOption {
 value: string | number | null | undefined;
 label: string;
}

interface CurrencyOption {
 code: string;
 name: string;
}

interface TaxOption {
 pkid: string;
 name: string;
 code?: string;
 rate?: number;
}

interface UnitOption {
 id: number;
 name: string;
 code: string;
 symbol: string;
}

const ModalIntermediateGoods = ({
 modal,
 modalEdit,
 setModal,
 setModalEdit,
 refetch,
}: IModalIntermediateGoodsProps) => {
 const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
 const { t } = useTranslation();
 const { data: currencyOptions, isLoading: isCurrencyLoading } =
 useGetAllCurrencyByDropdown();
 const { data: taxOptions, isLoading: isTaxLoading } =
 useGetAllTaxByDropdown();
 const { data: unitOptions, isLoading: isUnitLoading } =
 useGetAllUnitByDropdown();
 const { mutateAsync: createItem } = useCreateItem();
 const { mutateAsync: updateItem } = useUpdateItem();

 const updatedInitialState = {
 ...itemInitialState,
 item_category_pkid: 3,
 };
 const [form, setForm] = useState<ItemProperty>(updatedInitialState);
 const [emptyField, setEmptyField] = useState<string[]>([]);
 const [enabled, setEnabled] = useState(false);
 const {
 data: itemDetail,
 isLoading,
 refetch: refetchDetail,
 } = useGetItemByPkid(pkid, enabled);

 useEffect(() => {
 if (pkid && modalEdit && !isLoading) {
 setEnabled(true);
 refetchDetail();
 }
 }, [pkid, modalEdit, isLoading, refetchDetail]);

 useEffect(() => {
 if (itemDetail && modalEdit) {
 setForm({
 ...itemDetail,
 weight:
 itemDetail.weight !== null && itemDetail.weight !== undefined
 ? parseFloat(itemDetail.weight.toString())
 : 0,
 dimensions: itemDetail.dimensions ? Number(itemDetail.dimensions) : 0,
 purchase_price:
 itemDetail.purchase_price !== null &&
 itemDetail.purchase_price !== undefined
 ? parseFloat(itemDetail.purchase_price.toString())
 : 0,
 selling_price:
 itemDetail.selling_price !== null &&
 itemDetail.selling_price !== undefined
 ? parseFloat(itemDetail.selling_price.toString())
 : 0,
 });
 }
 }, [itemDetail, modalEdit]);

 const handleClose = () => {
 if (modal) {
 setModal(false);
 }
 if (modalEdit) {
 setModalEdit(false);
 }
 setEmptyField([]); // Reset emptyField on close
 setForm(updatedInitialState);
 };

 const handleOnChange = (
 value: string | number | boolean | Date | null,
 name: string,
 ) => {
 if (
 (name === 'selling_price' ||
 name === 'purchase_price' ||
 name === 'weight') &&
 typeof value === 'string'
 ) {
 const parsedValue = parseInt(value.replace(/\D/g, ''), 10) || 0;
 value = parsedValue;
 }
 setForm({ ...form, [name]: value });
 };

 const handleCancel = () => {
 if (JSON.stringify(form) === JSON.stringify(updatedInitialState)) {
 handleClose();
 } else {
 const confirmed = window.confirm(t('discard_message'));
 if (confirmed) {
 handleClose();
 }
 }
 };

 const mandatoryValidation = () => {
 const requiredField = ['code', 'name', 'currency_code', 'unit_pkid'];
 const missingFields = requiredField.filter(
 field => !form[field as keyof ItemProperty],
 );

 if (missingFields.length > 0) {
 setEmptyField(missingFields);
 return false;
 }
 return true;
 };

 const handleCreate = async (formData: ItemProperty) => {
 const payload: ItemCreatePayload = {
 code: formData.code,
 item_category_id: 3,
 unit_id: formData.unit_pkid ? Number(formData.unit_pkid) : null,
 tax_id: formData.tax_pkid ? Number(formData.tax_pkid) : null,
 currency_code: formData.currency_code,
 name: formData.name,
 purchase_price: Number(formData.purchase_price) || 0,
 selling_price: Number(formData.selling_price) || 0,
 description: formData.description || '',
 status: formData.status ?? true,
 sku: formData.sku || '',
 barcode: formData.barcode || '',
 weight: Number(formData.weight) || 0,
 dimensions: Number(formData.dimensions) || 0,
 };
 await createItem(payload);
 };

 const handleUpdate = async (formData: ItemProperty) => {
 const payload: ItemUpdatePayload = {
 code: formData.code,
 item_category_id: 3,
 unit_id: formData.unit_pkid ? Number(formData.unit_pkid) : null,
 tax_id: formData.tax_pkid ? Number(formData.tax_pkid) : null,
 currency_code: formData.currency_code,
 name: formData.name,
 purchase_price: Number(formData.purchase_price) || 0,
 selling_price: Number(formData.selling_price) || 0,
 description: formData.description || '',
 status: formData.status ?? true,
 sku: formData.sku || '',
 barcode: formData.barcode || '',
 weight: Number(formData.weight) || 0,
 dimensions: Number(formData.dimensions) || 0,
 };
 await updateItem({ pkid: formData.pkid as string | number, data: payload });
 };

 const handleSubmit = async () => {
 if (!mandatoryValidation()) {
 toast.error('An error occurred');
 return;
 }

 const confirmed = window.confirm(t('save_confirmation'));
 if (confirmed) {
 const toastId = toast.loading(t('saving_data'));
 try {
 if (modalEdit && form.pkid) {
 await handleUpdate(form);
 } else {
 await handleCreate(form);
 }
 toast.success(t('data_saved_success'), { id: toastId });
 handleClose();
 refetch();
 } catch (error: unknown) {
 let errorMessage = t('failed_to_save_data');
 if (axios.isAxiosError(error)) {
 errorMessage = error.response?.data?.message || error.message;
 } else if (error instanceof Error) {
 errorMessage = error.message;
 }
 toast.error(errorMessage, { id: toastId });
 }
 }
 };

 return (
 <Transition appear show={modal || modalEdit} as={Fragment}>
 <Dialog as='div' open={modal || modalEdit} onClose={handleCancel}>
 <Transition.Child
 as={Fragment}
 enter='ease-out duration-300'
 enterFrom='opacity-0'
 enterTo='opacity-100'
 leave='ease-in duration-200'
 leaveFrom='opacity-100'
 leaveTo='opacity-0'
 >
 <div className='fixed inset-0 bg-black/40 backdrop-blur-sm' />
 </Transition.Child>
 <div
 id='slideIn_down_modal'
 className='fixed inset-0 z-[998] overflow-y-auto'
 >
 <div className='flex min-h-screen items-start justify-center px-4 py-8'>
 <Dialog.Panel className='panel animate__animated animate__slideInDown w-full max-w-5xl overflow-hidden rounded-2xl border-0 p-0 text-black shadow-2xl dark:text-white-dark bg-[var(--color-background-panel)]'>
 <div className='flex items-center justify-between border-b border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-8 py-6 dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)]'>
 <h5 className='text-xl font-bold text-[var(--font-teks-tebal)] tracking-tight'>
 {modalEdit
 ? t('intermediate_good_edit_title')
 : t('intermediate_good_add_title')}
 </h5>
 <button
 onClick={handleCancel}
 type='button'
 className='text-[var(--font-teks-tipis)] hover:text-[var(--font-teks-standar)] dark:hover:text-[var(--font-teks-tipis)] transition-colors'
 >
 <IconX className='h-6 w-6' />
 </button>
 </div>
 <div className='p-8'>
 <div className='space-y-10'>
 {/* General Information Section */}
 <div className='flex flex-col gap-6'>
 <div className='flex items-center gap-3'>
 <div className='h-4 w-1 rounded-full bg-[var(--add-save-button)]' />
 <h3 className='font-bold text-[var(--font-teks-tebal)]'>
 {t('intermediate_good_detail_general')}
 </h3>
 <div className='h-px w-full bg-[var(--background-tabel)]' />
 </div>

 <div className='grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6'>
 <div className='flex flex-col gap-2'>
 <label
 htmlFor='itemCode'
 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('intermediate_good_col_code')}
 <span className='ml-1 text-red-500'>*</span>
 </label>
 <input
 id='itemCode'
 name='itemCode'
 type='text'
 placeholder={t('intermediate_good_code_placeholder')}
 className={cn(
 'h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] shadow-sm transition-all focus:border-[var(--add-save-button)] focus:ring-1 focus:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]',
 emptyField.includes('code') &&
 'border-red-500 focus:border-red-500 focus:ring-red-500',
 )}
 onChange={e => handleOnChange(e.target.value, 'code')}
 value={form.code || ''}
 />
 </div>

 <div className='flex flex-col gap-2'>
 <label
 htmlFor='itemName'
 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('intermediate_good_col_name')}
 <span className='ml-1 text-red-500'>*</span>
 </label>
 <input
 id='itemName'
 name='itemName'
 type='text'
 placeholder={t('intermediate_good_name_placeholder')}
 className={cn(
 'h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] shadow-sm transition-all focus:border-[var(--add-save-button)] focus:ring-1 focus:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]',
 emptyField.includes('name') &&
 'border-red-500 focus:border-red-500 focus:ring-red-500',
 )}
 onChange={e => handleOnChange(e.target.value, 'name')}
 value={form.name || ''}
 />
 </div>

 <div className='flex flex-col gap-2'>
 <label
 htmlFor='currency'
 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('intermediate_good_col_currency')}
 <span className='ml-1 text-red-500'>*</span>
 </label>
 <ReactSelect
 id='currency'
 name='currency'
 options={currencyOptions?.map(
 (option: CurrencyOption) => ({
 value: option.code,
 label: `${option.name} (${option.code})`,
 }),
 )}
 placeholder={t(
 'intermediate_good_currency_placeholder',
 )}
 className='basic-single'
 onChange={(selectedOption: SelectedOption | null) =>
 handleOnChange(
 selectedOption?.value || '',
 'currency_code',
 )
 }
 value={
 (form.currency_code
 ? {
 value: form.currency_code,
 label: (function () {
 const option = currencyOptions?.find(
 (opt: CurrencyOption) =>
 opt.code === form.currency_code,
 );
 return option
 ? `${option.name} (${option.code})`
 : form.currency_code;
 })(),
 }
 : null) as SelectedOption | null
 }
 isLoading={isCurrencyLoading}
 styles={{
 control: (base, state) => ({
 ...base,
 height: '48px',
 borderRadius: '12px',
 borderWidth: '1px',
 borderColor: emptyField.includes('currency_code')
 ? '#ef4444'
 : state.isFocused
 ? '#f97316'
 : '#e7e5e4',
 backgroundColor: state.isFocused
 ? '#ffffff'
 : '#fafaf9',
 boxShadow: state.isFocused
 ? '0 0 0 1px #f97316'
 : '0 1px 2px 0 rgb(0 0 0 / 0.05)',
 '&:hover': {
 borderColor: state.isFocused
 ? '#f97316'
 : '#d6d3d1',
 },
 }),
 placeholder: base => ({
 ...base,
 color: '#a8a29e',
 fontSize: '0.875rem',
 fontWeight: '500',
 }),
 singleValue: base => ({
 ...base,
 color: '#1c1917',
 fontSize: '0.875rem',
 fontWeight: '500',
 }),
 }}
 />
 </div>

 <div className='flex flex-col gap-2'>
 <label
 htmlFor='purchasePrice'
 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('intermediate_good_col_purchase_price')}
 </label>
 <PriceInput
 currencyCode={form.currency_code ?? 'IDR'}
 placeholder={t(
 'intermediate_good_purchase_price_placeholder',
 )}
 value={form.purchase_price?.toString() ?? ''}
 isDisabled={false}
 isError={emptyField.includes('purchase_price')}
 onChange={e =>
 handleOnChange(e.target.value, 'purchase_price')
 }
 />
 </div>

 <div className='flex flex-col gap-2'>
 <label
 htmlFor='sellingPrice'
 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('intermediate_good_col_selling_price')}
 </label>
 <PriceInput
 currencyCode={form.currency_code ?? 'IDR'}
 placeholder={t(
 'intermediate_good_selling_price_placeholder',
 )}
 value={form.selling_price?.toString() ?? ''}
 isDisabled={false}
 isError={emptyField.includes('selling_price')}
 onChange={e =>
 handleOnChange(e.target.value, 'selling_price')
 }
 />
 </div>

 <div className='flex flex-col gap-2'>
 <label
 htmlFor='taxType'
 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('intermediate_good_col_tax')}
 </label>
 <ReactSelect
 id='taxType'
 name='taxType'
 options={[
 { value: '', label: t('none') },
 ...(taxOptions
 ? taxOptions.map((option: TaxOption) => ({
 value: option.pkid,
 label: option.name,
 }))
 : []),
 ]}
 placeholder={t('intermediate_good_tax_placeholder')}
 className='basic-single'
 onChange={(selectedOption: SelectedOption | null) =>
 handleOnChange(
 selectedOption?.value || '',
 'tax_pkid',
 )
 }
 value={
 (form.tax_pkid
 ? {
 value: form.tax_pkid,
 label:
 taxOptions?.find(
 (option: TaxOption) =>
 String(option.pkid) ===
 String(form.tax_pkid),
 )?.name || t('none'),
 }
 : {
 value: '',
 label: t('none'),
 }) as SelectedOption | null
 }
 isLoading={isTaxLoading}
 styles={{
 control: (base, state) => ({
 ...base,
 height: '48px',
 borderRadius: '12px',
 borderWidth: '1px',
 borderColor: state.isFocused
 ? '#f97316'
 : '#e7e5e4',
 backgroundColor: state.isFocused
 ? '#ffffff'
 : '#fafaf9',
 boxShadow: state.isFocused
 ? '0 0 0 1px #f97316'
 : '0 1px 2px 0 rgb(0 0 0 / 0.05)',
 '&:hover': {
 borderColor: state.isFocused
 ? '#f97316'
 : '#d6d3d1',
 },
 }),
 placeholder: base => ({
 ...base,
 color: '#a8a29e',
 fontSize: '0.875rem',
 fontWeight: '500',
 }),
 singleValue: base => ({
 ...base,
 color: '#1c1917',
 fontSize: '0.875rem',
 fontWeight: '500',
 }),
 }}
 />
 </div>

 <div className='flex flex-col gap-2'>
 <label
 htmlFor='status'
 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('intermediate_good_col_status')}
 </label>
 <ReactSelect
 id='status'
 name='status'
 placeholder={t(
 'intermediate_good_status_placeholder',
 )}
 className='basic-single'
 options={itemStatusOptions.map(opt => ({
 ...opt,
 label: t(opt.label.toLowerCase()),
 }))}
 isSearchable={true}
 isClearable={false}
 menuPlacement='auto'
 isDisabled={!modalEdit}
 onChange={(selectedOption: SelectedOption | null) =>
 handleOnChange(
 selectedOption?.value || '',
 'status',
 )
 }
 value={
 (form.status !== undefined && form.status !== null
 ? {
 value: Number(form.status),
 label: t(
 itemStatusOptions
 .find(
 (item: { value: number }) =>
 item.value === Number(form.status),
 )
 ?.label.toLowerCase() ?? '',
 ),
 }
 : null) as SelectedOption | null
 }
 styles={{
 control: (base, state) => ({
 ...base,
 height: '48px',
 borderRadius: '12px',
 borderWidth: '1px',
 borderColor: state.isFocused
 ? '#f97316'
 : '#e7e5e4',
 backgroundColor: state.isFocused
 ? '#ffffff'
 : '#fafaf9',
 boxShadow: state.isFocused
 ? '0 0 0 1px #f97316'
 : '0 1px 2px 0 rgb(0 0 0 / 0.05)',
 opacity: !modalEdit ? 0.6 : 1,
 cursor: !modalEdit ? 'not-allowed' : 'default',
 '&:hover': {
 borderColor: state.isFocused
 ? '#f97316'
 : '#d6d3d1',
 },
 }),
 placeholder: base => ({
 ...base,
 color: '#a8a29e',
 fontSize: '0.875rem',
 fontWeight: '500',
 }),
 singleValue: base => ({
 ...base,
 color: '#1c1917',
 fontSize: '0.875rem',
 fontWeight: '500',
 }),
 }}
 />
 </div>
 </div>
 </div>

 {/* Physical & Logistics Section */}
 <div className='flex flex-col gap-6'>
 <div className='flex items-center gap-3'>
 <div className='h-4 w-1 rounded-full bg-[var(--add-save-button)]' />
 <h3 className='font-bold text-[var(--font-teks-tebal)]'>
 {t('intermediate_good_physical_logistics')}
 </h3>
 <div className='h-px w-full bg-[var(--background-tabel)]' />
 </div>

 <div className='grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6'>
 <div className='flex flex-col gap-2'>
 <label
 htmlFor='unit'
 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('intermediate_good_col_unit')}
 <span className='ml-1 text-red-500'>*</span>
 </label>
 <ReactSelect
 id='unit'
 name='unit'
 options={unitOptions?.map((option: UnitOption) => ({
 value: option.id,
 label: `${option.name} (${option.symbol})`,
 }))}
 placeholder={t('intermediate_good_unit_placeholder')}
 className='basic-single'
 onChange={(selectedOption: SelectedOption | null) =>
 handleOnChange(
 selectedOption?.value || '',
 'unit_pkid',
 )
 }
 value={
 (form.unit_pkid
 ? {
 value: form.unit_pkid,
 label: (function () {
 const option = unitOptions?.find(
 (opt: UnitOption) =>
 Number(opt.id) ===
 Number(form.unit_pkid),
 );
 return option
 ? `${option.name} (${option.symbol})`
 : '';
 })(),
 }
 : null) as SelectedOption | null
 }
 isLoading={isUnitLoading}
 styles={{
 control: (base, state) => ({
 ...base,
 height: '48px',
 borderRadius: '12px',
 borderWidth: '1px',
 borderColor: emptyField.includes('unit_pkid')
 ? '#ef4444'
 : state.isFocused
 ? '#f97316'
 : '#e7e5e4',
 backgroundColor: state.isFocused
 ? '#ffffff'
 : '#fafaf9',
 boxShadow: state.isFocused
 ? '0 0 0 1px #f97316'
 : '0 1px 2px 0 rgb(0 0 0 / 0.05)',
 '&:hover': {
 borderColor: state.isFocused
 ? '#f97316'
 : '#d6d3d1',
 },
 }),
 placeholder: base => ({
 ...base,
 color: '#a8a29e',
 fontSize: '0.875rem',
 fontWeight: '500',
 }),
 singleValue: base => ({
 ...base,
 color: '#1c1917',
 fontSize: '0.875rem',
 fontWeight: '500',
 }),
 }}
 />
 </div>

 <div className='flex flex-col gap-2'>
 <label
 htmlFor='sku'
 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('intermediate_good_col_sku')}
 </label>
 <input
 id='sku'
 name='sku'
 type='text'
 placeholder={t('intermediate_good_sku_placeholder')}
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] shadow-sm transition-all focus:border-[var(--add-save-button)] focus:ring-1 focus:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 onChange={e => handleOnChange(e.target.value, 'sku')}
 value={form.sku || ''}
 />
 </div>

 <div className='flex flex-col gap-2'>
 <label
 htmlFor='barcode'
 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('intermediate_good_col_barcode')}
 </label>
 <input
 id='barcode'
 name='barcode'
 type='text'
 placeholder={t(
 'intermediate_good_barcode_placeholder',
 )}
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] shadow-sm transition-all focus:border-[var(--add-save-button)] focus:ring-1 focus:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 onChange={e =>
 handleOnChange(e.target.value, 'barcode')
 }
 value={form.barcode || ''}
 />
 </div>

 <div className='flex flex-col gap-2'>
 <label
 htmlFor='weight'
 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('intermediate_good_col_weight')}
 </label>
 <QuantityInput
 quantityUnit={
 unitOptions?.find(
 (option: UnitOption) =>
 Number(option.id) === Number(form.unit_pkid),
 )?.symbol || ''
 }
 isDisabled={false}
 placeholder={t(
 'intermediate_good_weight_placeholder',
 )}
 value={form.weight?.toString() ?? ''}
 onChange={e =>
 handleOnChange(e.target.value, 'weight')
 }
 />
 </div>

 <div className='flex flex-col gap-2 md:col-span-2'>
 <label
 htmlFor='dimensions'
 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
 >
 {t('intermediate_good_col_dimensions')}
 </label>
 <input
 id='dimensions'
 name='dimensions'
 type='number'
 placeholder={t(
 'intermediate_good_dimensions_placeholder',
 )}
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium text-[var(--font-teks-tebal)] shadow-sm transition-all focus:border-[var(--add-save-button)] focus:ring-1 focus:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 onChange={e =>
 handleOnChange(Number(e.target.value), 'dimensions')
 }
 value={form.dimensions || 0}
 />
 </div>
 </div>
 </div>

 {/* Description Section */}
 <div className='flex flex-col gap-6'>
 <div className='flex items-center gap-3'>
 <div className='h-4 w-1 rounded-full bg-[var(--add-save-button)]' />
 <h3 className='font-bold text-[var(--font-teks-tebal)]'>
 {t('intermediate_good_col_description')}
 </h3>
 <div className='h-px w-full bg-[var(--background-tabel)]' />
 </div>

 <textarea
 id='description'
 name='description'
 rows={4}
 placeholder={t(
 'intermediate_good_description_placeholder',
 )}
 className='w-full rounded-2xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] p-4 text-sm font-medium text-[var(--font-teks-tebal)] shadow-sm transition-all focus:border-[var(--add-save-button)] focus:ring-1 focus:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]'
 onChange={e =>
 handleOnChange(e.target.value, 'description')
 }
 value={form.description || ''}
 />
 </div>
 </div>

 <div className='mt-12 flex items-center justify-end gap-3 rounded-b-2xl border-[var(--garis-tabel-stroke-button)] bg-[var(--color-background-panel)]'>
 <Button
 onClick={handleCancel}
 variant='ghost'
 className='rounded-xl px-6 py-2.5 text-sm font-bold text-[var(--font-teks-tipis)] transition-all hover:bg-[var(--background-tabel)] hover:text-[var(--font-teks-standar)] dark:text-[var(--font-teks-tebal)]0 dark:hover:bg-[var(--color-background-panel)]/50 dark:hover:text-[var(--font-teks-tipis)]'
 >
 {t('cancel')}
 </Button>
 <Button
 onClick={handleSubmit}
 className='rounded-xl bg-[var(--add-save-button)] px-8 py-2.5 text-sm font-bold text-white shadow-lg shadow-[var(--add-save-button)]/20 transition-all hover:brightness-110 hover:shadow-[var(--add-save-button)]/30 dark:shadow-none'
 >
 {t('save')}
 </Button>
 </div>
 </div>
 </Dialog.Panel>
 </div>
 </div>
 </Dialog>
 </Transition>
 );
};

export default ModalIntermediateGoods;
