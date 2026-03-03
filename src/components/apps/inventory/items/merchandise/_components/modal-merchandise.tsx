import { Dialog, Transition } from '@headlessui/react';
import axios from 'axios';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import ReactSelect from 'react-select';
import { toast } from 'sonner';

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

interface IModalMerchandiseProps {
 modal: boolean;
 modalEdit: boolean;
 setModal: (value: boolean) => void;
 setModalEdit: (value: boolean) => void;
 refetch: () => void;
}

interface SelectedOption {
 value: string | number | null;
 label: string;
}

interface TaxOption {
 pkid: string;
 name: string;
 code: string;
 rate?: number;
}

interface OptionSelect {
 pkid: string | number;
 name: string | number;
 code: string | number;
 number: string | number;
}

interface UnitOption {
 id: number;
 name: string;
 code: string;
}

const ModalMerchandise = ({
 modal,
 modalEdit,
 setModal,
 setModalEdit,
 refetch,
}: IModalMerchandiseProps) => {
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
 item_category_pkid: 4,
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
 weight: itemDetail.weight
 ? parseFloat(itemDetail.weight.toString())
 : null,
 dimensions: itemDetail.dimensions ? Number(itemDetail.dimensions) : 0,
 purchase_price: itemDetail.purchase_price
 ? parseFloat(itemDetail.purchase_price.toString())
 : null,
 selling_price: itemDetail.selling_price
 ? parseFloat(itemDetail.selling_price.toString())
 : null,
 });
 }
 }, [itemDetail, modalEdit]);

 const handleClose = () => {
 setModal(false);
 setModalEdit(false);
 setForm(updatedInitialState);
 setEmptyField([]);
 setEnabled(false);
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
 item_category_id: 4,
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
 item_category_id: 4,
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
 toast.error(t('please_fill_all_mandatory_fields'));
 return;
 }

 try {
 if (modalEdit && form.pkid) {
 await handleUpdate(form);
 toast.success(t('merchandise_updated_success'));
 } else {
 await handleCreate(form);
 toast.success(t('merchandise_created_success'));
 }
 refetch();
 handleClose();
 } catch (error: unknown) {
 let errorMessage = t('failed_to_save_merchandise');
 if (axios.isAxiosError(error)) {
 errorMessage = error.response?.data?.message || error.message;
 } else if (error instanceof Error) {
 errorMessage = error.message;
 }
 toast.error(errorMessage);
 }
 };

 return (
 <Transition appear show={modal || modalEdit} as={Fragment}>
 <Dialog as='div' className='relative z-[999]' onClose={handleClose}>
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

 <div className='fixed inset-0 overflow-y-auto'>
 <div className='flex min-h-full items-center justify-center p-4 text-center'>
 <Transition.Child
 as={Fragment}
 enter='ease-out duration-300'
 enterFrom='opacity-0 scale-95'
 enterTo='opacity-100 scale-100'
 leave='ease-in duration-200'
 leaveFrom='opacity-100 scale-100'
 leaveTo='opacity-0 scale-95'
 >
 <Dialog.Panel className='w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-2xl transition-all border border-[var(--garis-tabel-stroke-button)]'>
 {/* Header */}
 <div className='flex items-center justify-between border-b border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-8 py-6'>
 <div className='flex flex-col gap-1'>
 <Dialog.Title className='text-xl font-bold text-[var(--font-teks-tebal)] tracking-tight'>
 {modalEdit
 ? t('edit_merchandise')
 : t('add_new_merchandise')}
 </Dialog.Title>
 <p className='text-sm text-[var(--font-teks-tipis)]'>
 {modalEdit
 ? t('edit_merchandise_desc')
 : t('add_new_merchandise_desc')}
 </p>
 </div>
 <button
 onClick={handleClose}
 className='rounded-full p-2 text-[var(--font-teks-tipis)] hover:bg-[var(--background-tabel)] hover:text-[var(--font-teks-standar)] transition-colors'
 >
 <IconX size={20} />
 </button>
 </div>

 {/* Content */}
 <div className='px-8 py-8'>
 <div className='grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2'>
 {/* Basic Info Section */}
 <div className='flex flex-col gap-8'>
 <div className='flex items-center gap-3'>
 <div className='h-4 w-1 rounded-full bg-[var(--add-save-button)]' />
 <h3 className='font-bold text-[var(--font-teks-tebal)]'>
 {t('basic_information')}
 </h3>
 </div>

 <div className='flex flex-col gap-6'>
 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {t('merchandise_col_code')}
 <span className='ml-1 text-red-500'>*</span>
 </label>
 <input
 type='text'
 value={form.code}
 onChange={e =>
 handleOnChange(e.target.value, 'code')
 }
 placeholder={t('merchandise_code_placeholder')}
 className={`h-12 w-full rounded-xl border bg-[var(--background-tabel)] px-4 text-sm font-medium transition-all focus:bg-white focus:outline-none focus:ring-1 ${
 emptyField.includes('code')
 ? 'border-red-500 ring-red-500'
 : 'border-[var(--garis-tabel-stroke-button)] focus:border-[var(--add-save-button)] focus:ring-[var(--add-save-button)]'
 }`}
 />
 </div>

 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {t('merchandise_col_item_name')}
 <span className='ml-1 text-red-500'>*</span>
 </label>
 <input
 type='text'
 value={form.name || ''}
 onChange={e =>
 handleOnChange(e.target.value, 'name')
 }
 placeholder={t('merchandise_name_placeholder')}
 className={`h-12 w-full rounded-xl border bg-[var(--background-tabel)] px-4 text-sm font-medium transition-all focus:bg-white focus:outline-none focus:ring-1 ${
 emptyField.includes('name')
 ? 'border-red-500 ring-red-500'
 : 'border-[var(--garis-tabel-stroke-button)] focus:border-[var(--add-save-button)] focus:ring-[var(--add-save-button)]'
 }`}
 />
 </div>

 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {t('merchandise_col_description')}
 </label>
 <textarea
 value={form.description || ''}
 onChange={e =>
 handleOnChange(e.target.value, 'description')
 }
 placeholder={t(
 'merchandise_description_placeholder',
 )}
 rows={4}
 className='w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] p-4 text-sm font-medium transition-all focus:bg-white focus:border-[var(--add-save-button)] focus:outline-none focus:ring-1 focus:ring-[var(--add-save-button)]'
 />
 </div>
 </div>
 </div>

 {/* Pricing & Tax Section */}
 <div className='flex flex-col gap-8'>
 <div className='flex items-center gap-3'>
 <div className='h-4 w-1 rounded-full bg-[var(--add-save-button)]' />
 <h3 className='font-bold text-[var(--font-teks-tebal)]'>
 {t('pricing_tax')}
 </h3>
 </div>

 <div className='grid grid-cols-1 gap-6'>
 <div className='flex flex-col gap-2'>
 <label className='text-[var(--font-teks-standar)] font-bold uppercase tracking-wider'>
 {t('merchandise_col_currency')}
 <span className='ml-1 text-red-500'>*</span>
 </label>
 <ReactSelect
 options={currencyOptions?.map(
 (item: OptionSelect) => ({
 value: item.pkid,
 label: item.code,
 }),
 )}
 onChange={(selectedOption: SelectedOption | null) =>
 handleOnChange(
 selectedOption?.value || null,
 'currency_pkid',
 )
 }
 placeholder={t('select_currency')}
 isLoading={isCurrencyLoading}
 className='basic-single'
 classNames={{
 control: state =>
 `!h-12 !rounded-xl !border ${
 emptyField.includes('currency_code')
 ? '!border-red-500 !ring-red-500'
 : '!border-[var(--garis-tabel-stroke-button)]'
 } !bg-[var(--background-tabel)] ${state.isFocused ? '!border-[var(--add-save-button)] !ring-1 !ring-[var(--add-save-button)] !bg-white' : ''}`,
 }}
 />
 </div>

 <div className='grid grid-cols-2 gap-4'>
 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {t('merchandise_col_purchase_price')}
 </label>
 <PriceInput
 currencyCode={form.currency_code ?? 'IDR'}
 value={form.purchase_price?.toString() ?? ''}
 onChange={e =>
 handleOnChange(e.target.value, 'purchase_price')
 }
 placeholder='0'
 isDisabled={false}
 />
 </div>
 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {t('merchandise_col_selling_price')}
 </label>
 <PriceInput
 currencyCode={form.currency_code ?? 'IDR'}
 value={form.selling_price?.toString() ?? ''}
 onChange={e =>
 handleOnChange(e.target.value, 'selling_price')
 }
 placeholder='0'
 isDisabled={false}
 />
 </div>
 </div>

 <div className='grid grid-cols-2 gap-4'>
 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {t('merchandise_col_tax')}
 </label>
 <ReactSelect
 options={[
 { value: '', label: t('none') },
 ...(taxOptions?.map((opt: OptionSelect) => ({
 value: opt.pkid,
 label: opt.name,
 })) || []),
 ]}
 value={
 (form.tax_pkid
 ? {
 value: form.tax_pkid,
 label:
 taxOptions?.find(
 (o: TaxOption) =>
 String(o.pkid) ===
 String(form.tax_pkid),
 )?.name || t('none'),
 }
 : {
 value: '',
 label: t('none'),
 }) as SelectedOption | null
 }
 onChange={(opt: SelectedOption | null) =>
 handleOnChange(opt?.value ?? null, 'tax_pkid')
 }
 isLoading={isTaxLoading}
 classNames={{
 control: state =>
 `!h-12 !rounded-xl !border !border-[var(--garis-tabel-stroke-button)] !bg-[var(--background-tabel)] ${state.isFocused ? '!border-[var(--add-save-button)] !ring-1 !ring-[var(--add-save-button)] !bg-white' : ''}`,
 }}
 />
 </div>
 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {t('merchandise_col_status')}
 </label>
 <ReactSelect
 options={itemStatusOptions.map(opt => ({
 ...opt,
 label: t(opt.label.toLowerCase()),
 }))}
 value={
 (form.status !== null
 ? {
 value: form.status ? 1 : 0,
 label: t(
 itemStatusOptions
 .find(
 (o: {
 value: number;
 label: string;
 }) =>
 o.value === (form.status ? 1 : 0),
 )
 ?.label.toLowerCase() || '',
 ),
 }
 : null) as SelectedOption | null
 }
 onChange={(opt: SelectedOption | null) =>
 handleOnChange(
 opt?.value === 1 ? true : false,
 'status',
 )
 }
 isDisabled={!modalEdit}
 classNames={{
 control: state =>
 `!h-12 !rounded-xl !border !border-[var(--garis-tabel-stroke-button)] !bg-[var(--background-tabel)] ${state.isFocused ? '!border-[var(--add-save-button)] !ring-1 !ring-[var(--add-save-button)] !bg-white' : ''}`,
 }}
 />
 </div>
 </div>
 </div>
 </div>

 {/* Physical & Inventory Section */}
 <div className='flex flex-col gap-8'>
 <div className='flex items-center gap-3'>
 <div className='h-4 w-1 rounded-full bg-[var(--add-save-button)]' />
 <h3 className='font-bold text-[var(--font-teks-tebal)]'>
 {t('physical_inventory')}
 </h3>
 </div>

 <div className='grid grid-cols-1 gap-6'>
 <div className='flex flex-col gap-2'>
 <label className='text-[var(--font-teks-standar)] font-bold uppercase tracking-wider'>
 {t('merchandise_col_unit')}
 <span className='ml-1 text-red-500'>*</span>
 </label>
 <ReactSelect
 options={unitOptions?.map((opt: UnitOption) => ({
 value: opt.id,
 label: `${opt.name} (${opt.code})`,
 }))}
 value={
 (form.unit_pkid
 ? {
 value: form.unit_pkid,
 label: (function () {
 const option = unitOptions?.find(
 (o: UnitOption) =>
 Number(o.id) ===
 Number(form.unit_pkid),
 );
 return option
 ? `${option.name} (${option.code})`
 : '';
 })(),
 }
 : null) as SelectedOption | null
 }
 onChange={(opt: SelectedOption | null) =>
 handleOnChange(opt?.value ?? null, 'unit_pkid')
 }
 placeholder={t('select_unit')}
 isLoading={isUnitLoading}
 classNames={{
 control: state =>
 `!h-12 !rounded-xl !border ${
 emptyField.includes('unit_pkid')
 ? '!border-red-500 !ring-red-500'
 : '!border-[var(--garis-tabel-stroke-button)]'
 } !bg-[var(--background-tabel)] ${state.isFocused ? '!border-[var(--add-save-button)] !ring-1 !ring-[var(--add-save-button)] !bg-white' : ''}`,
 }}
 />
 </div>

 <div className='grid grid-cols-2 gap-4'>
 <div className='flex flex-col gap-2'>
 <label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {t('merchandise_col_weight')}
 </label>
 <QuantityInput
 quantityUnit={
 unitOptions?.find(
 (o: UnitOption) =>
 Number(o.id) === Number(form.unit_pkid),
 )?.symbol || ''
 }
 value={form.weight?.toString() ?? ''}
 onChange={e =>
 handleOnChange(e.target.value, 'weight')
 }
 placeholder='0'
 isDisabled={false}
 />
 </div>
 <div className='flex flex-col gap-2'>
 <label className='text-[var(--font-teks-standar)] font-bold uppercase tracking-wider'>
 {t('merchandise_col_dimension')}
 </label>
 <input
 type='number'
 value={form.dimensions || 0}
 onChange={e =>
 handleOnChange(
 Number(e.target.value),
 'dimensions',
 )
 }
 placeholder='0'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium transition-all focus:bg-white focus:border-[var(--add-save-button)] focus:outline-none focus:ring-1 focus:ring-[var(--add-save-button)]'
 />
 </div>
 </div>

 <div className='grid grid-cols-2 gap-4'>
 <div className='flex flex-col gap-2'>
 <label className='text-[var(--font-teks-standar)] font-bold uppercase tracking-wider'>
 SKU
 </label>
 <input
 type='text'
 value={form.sku || ''}
 onChange={e =>
 handleOnChange(e.target.value, 'sku')
 }
 placeholder='SKU-XXXX'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium transition-all focus:bg-white focus:border-[var(--add-save-button)] focus:outline-none focus:ring-1 focus:ring-[var(--add-save-button)]'
 />
 </div>
 <div className='flex flex-col gap-2'>
 <label className='text-[var(--font-teks-standar)] font-bold uppercase tracking-wider'>
 Barcode
 </label>
 <input
 type='text'
 value={form.barcode || ''}
 onChange={e =>
 handleOnChange(e.target.value, 'barcode')
 }
 placeholder='EAN-13'
 className='h-12 w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-4 text-sm font-medium transition-all focus:bg-white focus:border-[var(--add-save-button)] focus:outline-none focus:ring-1 focus:ring-[var(--add-save-button)]'
 />
 </div>
 </div>
 </div>
 </div>
 </div>
 </div>

 {/* Footer */}
 <div className='flex items-center justify-end gap-3 border-t border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-8 py-6'>
 <Button
 variant='ghost'
 onClick={handleClose}
 className='text-[var(--font-teks-standar)] hover:bg-[var(--background-tabel)]'
 >
 {t('cancel')}
 </Button>
 <Button
 onClick={handleSubmit}
 className='bg-[var(--add-save-button)] hover:brightness-110 text-white px-8'
 >
 {t('save')}
 </Button>
 </div>
 </Dialog.Panel>
 </Transition.Child>
 </div>
 </div>
 </Dialog>
 </Transition>
 );
};

export default ModalMerchandise;
