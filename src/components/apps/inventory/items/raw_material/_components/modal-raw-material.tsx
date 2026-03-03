'use client';

import axios from 'axios';
import { Package, Save } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';

import { cn } from '@/lib/utils';
import { useGetAllTaxByDropdown } from '@/hooks/general_system/tax/useGetAllTaxByDropdown';
import { useCreateItem } from '@/hooks/inventory/items/item/useCreateItem';
import { useGetItemByPkid } from '@/hooks/inventory/items/item/useGetItemByPkid';
import { useUpdateItem } from '@/hooks/inventory/items/item/useUpdateItem';

import { CurrencyCombobox } from '@/components/apps/general_ledger/currency/currencyCombobox';
import { UnitCombobox } from '@/components/apps/inventory/master_data/unit/UnitCombobox';
import PriceInput from '@/components/commons/price-input';
import QuantityInput from '@/components/commons/quantity-input';
import {
 AlertDialog,
 AlertDialogAction,
 AlertDialogCancel,
 AlertDialogContent,
 AlertDialogDescription,
 AlertDialogFooter,
 AlertDialogHeader,
 AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
 Dialog,
 DialogContent,
 DialogFooter,
 DialogHeader,
 DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
 Select,
 SelectContent,
 SelectItem,
 SelectTrigger,
 SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import { IRootState } from '@/store';

import {
 ItemCreatePayload,
 itemInitialState,
 ItemProperty,
 ItemUpdatePayload,
} from '@/helpers/utils/inventory/item/item';

interface TaxOption {
 pkid: string;
 name: string;
 code: string;
 rate?: number;
}

interface IModalRawMaterialProps {
 modal: boolean;
 modalEdit: boolean;
 setModal: (value: boolean) => void;
 setModalEdit: (value: boolean) => void;
 refetch: () => void;
}

const ModalRawMaterial = ({
 modal,
 modalEdit,
 setModal,
 setModalEdit,
 refetch,
}: IModalRawMaterialProps) => {
 const { t } = useTranslation();
 const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

 // Initial state with memoization
 const updatedInitialState = React.useMemo(
 () => ({
 ...itemInitialState,
 item_category_pkid: 2, // Raw Material category
 }),
 [],
 );

 // Local State
 const [form, setForm] = useState<ItemProperty>(updatedInitialState);
 const [errors, setErrors] = useState<
 Partial<Record<keyof ItemProperty, boolean>>
 >({});

 // Confirmation States
 const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
 const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);

 // Mutations
 const { mutateAsync: createItem, isPending: isCreating } = useCreateItem();
 const { mutateAsync: updateItem, isPending: isUpdating } = useUpdateItem();

 // Fetch Detail
 const {
 data: itemDetail,
 isLoading: isLoadingDetail,
 refetch: refetchDetail,
 } = useGetItemByPkid(pkid, modalEdit && !!pkid);

 // Fetch Tax Options
 const { data: taxOptions } = useGetAllTaxByDropdown();

 // Sync Data on Open
 useEffect(() => {
 if (pkid && modalEdit && !isLoadingDetail) {
 refetchDetail();
 if (itemDetail) {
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
 } else if (!modalEdit) {
 setForm(updatedInitialState);
 }
 }, [
 pkid,
 modalEdit,
 itemDetail,
 isLoadingDetail,
 refetchDetail,
 updatedInitialState,
 ]);

 const isOpen = modal || modalEdit;
 const isPending = isCreating || isUpdating;

 // Handlers
 const handleOnChange = (
 value: string | number | boolean | null,
 key: keyof ItemProperty,
 ) => {
 // Parse numeric values
 if (
 (key === 'selling_price' ||
 key === 'purchase_price' ||
 key === 'weight' ||
 key === 'tax_pkid' ||
 key === 'unit_pkid') &&
 typeof value === 'string'
 ) {
 const parsedValue = parseInt(value.replace(/[^0-9]/g, '')) || 0;
 value = parsedValue === 0 && value !== '0' ? null : parsedValue;
 }

 setForm(prev => ({ ...prev, [key]: value }));

 // Clear error when user types
 if (errors[key]) {
 setErrors(prev => ({ ...prev, [key]: false }));
 }
 };

 const resetAndClose = () => {
 if (modal) setModal(false);
 if (modalEdit) setModalEdit(false);
 setForm(updatedInitialState);
 setErrors({});
 };

 const handleClose = () => {
 const pristine =
 JSON.stringify(form) === JSON.stringify(updatedInitialState);

 if (!pristine) {
 setConfirmDiscardOpen(true);
 } else {
 resetAndClose();
 }
 };

 const mandatoryValidation = (): boolean => {
 const newErrors: Partial<Record<keyof ItemProperty, boolean>> = {};

 // Required fields
 if (!form.name) newErrors.name = true;
 if (!form.code) newErrors.code = true;
 if (!form.currency_code) newErrors.currency_code = true;
 if (!form.unit_pkid) newErrors.unit_pkid = true;

 setErrors(newErrors);
 return Object.keys(newErrors).length === 0;
 };

 const handleSaveClick = () => {
 if (!mandatoryValidation()) {
 toast.error(t('raw_material_validation_error'));
 return;
 }
 setConfirmSaveOpen(true);
 };

 const handleCreate = async (formData: ItemProperty) => {
 const payload: ItemCreatePayload = {
 code: formData.code,
 item_category_id: 2,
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
 item_category_id: 2,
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
 await updateItem({ pkid: pkid as string | number, data: payload });
 };

 const performSave = async () => {
 const toastId = toast.loading(t('raw_material_saving'));

 try {
 if (modalEdit) {
 await handleUpdate(form);
 } else {
 await handleCreate(form);
 }
 toast.success(t('raw_material_save_success'), { id: toastId });

 refetch();
 resetAndClose();
 } catch (error) {
 if (axios.isAxiosError(error)) {
 const message = error.response?.data?.message || error.message;
 toast.error(t('raw_material_save_failed') + `: ${message}`, {
 id: toastId,
 });
 } else {
 toast.error(t('raw_material_save_failed'), { id: toastId });
 }
 } finally {
 setConfirmSaveOpen(false);
 }
 };

 const SectionHeader = ({ title }: { title: string }) => (
 <div className='mb-6 flex items-center gap-3'>
 <div className='h-4 w-1 rounded-full bg-[var(--add-save-button)]'></div>
 <h3 className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {title}
 </h3>
 <div className='h-px flex-1 bg-[var(--garis-tabel-stroke-button)] dark:bg-[var(--background-tabel)]'></div>
 </div>
 );

 const FormLabel = ({
 label,
 required,
 }: {
 label: string;
 required?: boolean;
 }) => (
 <Label className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
 {label} {required && <span className='text-red-500'>*</span>}
 </Label>
 );

 return (
 <>
 <Dialog open={isOpen} onOpenChange={open => !open && handleClose()}>
 <DialogContent className='max-w-6xl max-h-[90vh] flex flex-col p-0 overflow-hidden gap-0 border-none bg-transparent shadow-none'>
 {/* Main Container with Shadow and Radius */}
 <div className='flex flex-col flex-1 overflow-hidden bg-[var(--color-background-panel)] rounded-2xl shadow-2xl border border-[var(--garis-tabel-stroke-button)]'>
 {/* Header */}
 <DialogHeader className='px-8 py-6 border-b border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] flex flex-row items-center justify-between space-y-0 shrink-0'>
 <div className='flex items-center gap-5'>
 <div className='flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--add-save-button)]/10 border border-[var(--add-save-button)]/20 text-[var(--add-save-button)] shadow-sm'>
 <Package className='h-8 w-8' />
 </div>
 <div className='flex flex-col gap-1'>
 <DialogTitle className='text-2xl font-bold text-[var(--font-teks-tebal)] tracking-tight'>
 {modalEdit
 ? t('raw_material_edit_title')
 : t('raw_material_create_title')}
 </DialogTitle>
 <p className='text-sm font-medium text-[var(--font-teks-tipis)]'>
 {t('raw_material_modal_desc')}
 </p>
 </div>
 </div>
 </DialogHeader>

 {/* Body */}
 <div className='flex-1 overflow-y-auto p-8 bg-[var(--color-background-panel)] custom-scrollbar'>
 <div className='grid grid-cols-1 md:grid-cols-12 gap-10'>
 {/* Left Side - Main Info */}
 <div className='md:col-span-12 space-y-10'>
 {/* General Info Section */}
 <section>
 <SectionHeader title={t('raw_material_detail_general')} />
 <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
 <div className='space-y-3 lg:col-span-1'>
 <FormLabel
 label={t('raw_material_col_code')}
 required
 />
 <Input
 placeholder={t('raw_material_code_placeholder')}
 value={form.code || ''}
 onChange={e => handleOnChange(e.target.value, 'code')}
 disabled={modalEdit || isPending}
 className={cn(
 'h-12 rounded-xl text-base font-medium border-[var(--garis-tabel-stroke-button)] focus-visible:border-[var(--add-save-button)] focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] focus-visible:ring-offset-0 transition-all dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)]',
 errors.code &&
 'border-red-500 bg-red-50 focus-visible:ring-red-500 dark:bg-red-950/20',
 )}
 />
 {errors.code && (
 <p className='text-xs font-bold text-red-500 animate-in fade-in slide-in-from-top-1'>
 {t('raw_material_code_required')}
 </p>
 )}
 </div>
 <div className='space-y-3 lg:col-span-3'>
 <FormLabel
 label={t('raw_material_col_name')}
 required
 />
 <Input
 placeholder={t('raw_material_name_placeholder')}
 value={form.name || ''}
 onChange={e => handleOnChange(e.target.value, 'name')}
 disabled={isPending}
 className={cn(
 'h-12 rounded-xl text-base font-medium border-[var(--garis-tabel-stroke-button)] focus-visible:border-[var(--add-save-button)] focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] focus-visible:ring-offset-0 transition-all dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)]',
 errors.name &&
 'border-red-500 bg-red-50 focus-visible:ring-red-500 dark:bg-red-950/20',
 )}
 />
 {errors.name && (
 <p className='text-xs font-bold text-red-500 animate-in fade-in slide-in-from-top-1'>
 {t('raw_material_name_required')}
 </p>
 )}
 </div>

 <div className='space-y-3'>
 <FormLabel label={t('raw_material_sku')} />
 <Input
 placeholder={t('raw_material_sku_placeholder')}
 value={form.sku || ''}
 onChange={e => handleOnChange(e.target.value, 'sku')}
 disabled={isPending}
 className='h-12 rounded-xl font-medium border-[var(--garis-tabel-stroke-button)] focus-visible:border-[var(--add-save-button)] focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] focus-visible:ring-offset-0 transition-all dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)]'
 />
 </div>

 <div className='space-y-3'>
 <FormLabel label={t('raw_material_barcode')} />
 <Input
 placeholder={t('raw_material_barcode_placeholder')}
 value={form.barcode || ''}
 onChange={e =>
 handleOnChange(e.target.value, 'barcode')
 }
 disabled={isPending}
 className='h-12 rounded-xl font-medium border-[var(--garis-tabel-stroke-button)] focus-visible:border-[var(--add-save-button)] focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] focus-visible:ring-offset-0 transition-all dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)]'
 />
 </div>

 <div className='space-y-3'>
 <FormLabel label={t('raw_material_status')} />
 <Select
 disabled={!modalEdit || isPending}
 onValueChange={value =>
 handleOnChange(value === '1', 'status')
 }
 value={
 form.status !== null
 ? form.status
 ? '1'
 : '0'
 : undefined
 }
 >
 <SelectTrigger className='h-12 rounded-xl border-[var(--garis-tabel-stroke-button)] focus:border-[var(--add-save-button)] focus:ring-1 focus:ring-[var(--add-save-button)] focus:ring-offset-0 dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] transition-all'>
 <SelectValue
 placeholder={t('raw_material_status_placeholder')}
 />
 </SelectTrigger>
 <SelectContent>
 <SelectItem value='1'>{t('active')}</SelectItem>
 <SelectItem value='0'>{t('inactive')}</SelectItem>
 </SelectContent>
 </Select>
 </div>
 </div>
 </section>

 {/* Pricing and Tax Section */}
 <section>
 <SectionHeader title={t('raw_material_pricing_tax')} />
 <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
 <div className='space-y-3'>
 <FormLabel
 label={t('raw_material_currency')}
 required
 />
 <CurrencyCombobox
 value={form.currency_code}
 onChange={val => handleOnChange(val, 'currency_code')}
 valueType='code'
 disabled={isPending}
 error={errors.currency_code}
 modal={isOpen}
 />
 {errors.currency_code && (
 <p className='text-xs font-bold text-red-500'>
 {t('raw_material_currency_required')}
 </p>
 )}
 </div>

 <div className='space-y-3'>
 <FormLabel
 label={t('raw_material_purchase_price_placeholder')}
 />
 <PriceInput
 currencyCode={form.currency_code ?? 'IDR'}
 placeholder={t(
 'raw_material_purchase_price_placeholder',
 )}
 value={form.purchase_price?.toString() ?? ''}
 isDisabled={isPending}
 onChange={e =>
 handleOnChange(e.target.value, 'purchase_price')
 }
 />
 </div>

 <div className='space-y-3'>
 <FormLabel
 label={t('raw_material_selling_price_placeholder')}
 />
 <PriceInput
 currencyCode={form.currency_code ?? 'IDR'}
 placeholder={t(
 'raw_material_selling_price_placeholder',
 )}
 value={form.selling_price?.toString() ?? ''}
 isDisabled={isPending}
 onChange={e =>
 handleOnChange(e.target.value, 'selling_price')
 }
 />
 </div>

 <div className='space-y-3'>
 <FormLabel label={t('raw_material_tax')} />
 <Select
 disabled={isPending}
 onValueChange={value =>
 handleOnChange(
 value === 'none' ? null : value,
 'tax_pkid',
 )
 }
 value={form.tax_pkid?.toString() || 'none'}
 >
 <SelectTrigger className='h-12 rounded-xl border-[var(--garis-tabel-stroke-button)] focus:border-[var(--add-save-button)] focus:ring-1 focus:ring-[var(--add-save-button)] focus:ring-offset-0 dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] transition-all'>
 <SelectValue placeholder={t('raw_material_tax')} />
 </SelectTrigger>
 <SelectContent>
 <SelectItem value='none'>{t('none')}</SelectItem>
 {taxOptions?.map((tax: TaxOption) => (
 <SelectItem
 key={tax.pkid}
 value={tax.pkid}
 className='py-3'
 >
 <div className='flex items-center gap-2'>
 <span className='font-mono font-semibold text-[var(--add-save-button)]'>
 {tax.code}
 </span>
 <span className='text-[var(--font-teks-tipis)] dark:text-[var(--font-teks-standar)]'>
 -
 </span>
 <span className='font-medium text-[var(--font-teks-tebal)]'>
 {tax.name}
 </span>
 <span className='ml-1 text-xs text-[var(--font-teks-tipis)]'>
 ({tax.rate}%)
 </span>
 </div>
 </SelectItem>
 ))}
 </SelectContent>
 </Select>
 </div>
 </div>
 </section>

 {/* Classification and Physics */}
 <div className='grid grid-cols-1 lg:grid-cols-2 gap-10'>
 <section className='space-y-6'>
 <SectionHeader title={t('raw_material_classification')} />
 <div className='space-y-3'>
 <FormLabel label={t('raw_material_unit')} required />
 <UnitCombobox
 value={form.unit_pkid}
 onChange={val => handleOnChange(val, 'unit_pkid')}
 disabled={isPending}
 error={!!errors.unit_pkid}
 modal={isOpen}
 />
 {errors.unit_pkid && (
 <p className='text-xs font-bold text-red-500'>
 {t('raw_material_unit_required')}
 </p>
 )}
 </div>
 </section>

 <section className='space-y-6'>
 <SectionHeader
 title={t('raw_material_physical_properties')}
 />
 <div className='grid grid-cols-2 gap-4'>
 <div className='space-y-3'>
 <FormLabel label={t('raw_material_weight')} />
 <QuantityInput
 quantityUnit='kg'
 isDisabled={isPending}
 placeholder={t('raw_material_weight_placeholder')}
 value={form.weight?.toString() ?? ''}
 onChange={e =>
 handleOnChange(e.target.value, 'weight')
 }
 />
 </div>
 <div className='space-y-3'>
 <FormLabel label={t('raw_material_dimensions')} />
 <Input
 type='number'
 placeholder={t(
 'raw_material_dimensions_placeholder',
 )}
 value={form.dimensions || 0}
 onChange={e =>
 handleOnChange(
 Number(e.target.value),
 'dimensions',
 )
 }
 disabled={isPending}
 className='h-12 rounded-xl border-[var(--garis-tabel-stroke-button)] focus-visible:border-[var(--add-save-button)] focus-visible:ring-1 focus-visible:ring-[var(--add-save-button)] focus-visible:ring-offset-0 transition-all dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)]'
 />
 </div>
 </div>
 </section>
 </div>

 {/* Description Section */}
 <section>
 <SectionHeader title={t('raw_material_col_description')} />
 <div className='space-y-3'>
 <Textarea
 placeholder={t('raw_material_description_placeholder')}
 value={form.description || ''}
 onChange={e =>
 handleOnChange(e.target.value, 'description')
 }
 disabled={isPending}
 className='flex min-h-[80px] w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-[var(--font-teks-tipis)] focus-visible:border-[var(--add-save-button)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-[var(--add-save-button)] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-gray-50 dark:placeholder:text-[var(--font-teks-tipis)] dark:focus-visible:border-[var(--add-save-button)] dark:focus-visible:ring-[var(--add-save-button)]'
 />
 </div>
 </section>
 </div>
 </div>
 </div>

 {/* Footer */}
 <DialogFooter className='px-8 py-6 border-t border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] flex flex-row items-center justify-between gap-4 shrink-0'>
 <Button
 variant='ghost'
 onClick={handleClose}
 disabled={isPending}
 className='h-12 px-8 font-bold text-[var(--font-teks-standar)] hover:text-[var(--font-teks-tebal)] hover:bg-[var(--background-tabel)] dark:text-[var(--font-teks-tipis)] dark:hover:text-[var(--font-teks-tebal)] transition-all rounded-xl'
 >
 {t('cancel')}
 </Button>
 <Button
 onClick={handleSaveClick}
 disabled={isPending}
 className='h-12 px-10 bg-[var(--add-save-button)] hover:brightness-110 active:brightness-90 text-white font-bold rounded-xl shadow-lg shadow-[var(--add-save-button)]/20 transition-all flex items-center gap-2'
 >
 {isPending ? (
 <>
 <span className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent' />
 <span>{t('raw_material_saving')}</span>
 </>
 ) : (
 <>
 <Save className='h-5 w-5' />
 <span>{t('save_changes')}</span>
 </>
 )}
 </Button>
 </DialogFooter>
 </div>
 </DialogContent>
 </Dialog>

 {/* Discard Confirmation */}
 <AlertDialog
 open={confirmDiscardOpen}
 onOpenChange={setConfirmDiscardOpen}
 >
 <AlertDialogContent className='rounded-2xl border-[var(--garis-tabel-stroke-button)]'>
 <AlertDialogHeader>
 <AlertDialogTitle className='text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('raw_material_discard_title')}
 </AlertDialogTitle>
 <AlertDialogDescription className='text-sm text-[var(--font-teks-tipis)] font-medium'>
 {t('raw_material_discard_prompt')}
 </AlertDialogDescription>
 </AlertDialogHeader>
 <AlertDialogFooter className='gap-3'>
 <AlertDialogCancel className='rounded-xl border-[var(--garis-tabel-stroke-button)] font-bold'>
 {t('cancel')}
 </AlertDialogCancel>
 <AlertDialogAction
 onClick={resetAndClose}
 className='rounded-xl bg-[var(--hapus-button-pos)] hover:brightness-110 text-white font-bold'
 >
 {t('discard')}
 </AlertDialogAction>
 </AlertDialogFooter>
 </AlertDialogContent>
 </AlertDialog>

 {/* Save Confirmation */}
 <AlertDialog open={confirmSaveOpen} onOpenChange={setConfirmSaveOpen}>
 <AlertDialogContent className='rounded-2xl border-[var(--garis-tabel-stroke-button)]'>
 <AlertDialogHeader>
 <AlertDialogTitle className='text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('raw_material_save_confirm')}
 </AlertDialogTitle>
 <AlertDialogDescription className='text-sm text-[var(--font-teks-tipis)] font-medium'>
 {t('raw_material_save_confirm_desc')}
 </AlertDialogDescription>
 </AlertDialogHeader>
 <AlertDialogFooter className='gap-3'>
 <AlertDialogCancel className='rounded-xl border-[var(--garis-tabel-stroke-button)] font-bold'>
 {t('cancel')}
 </AlertDialogCancel>
 <AlertDialogAction
 onClick={performSave}
 className='rounded-xl bg-[var(--add-save-button)] hover:brightness-110 text-white font-bold'
 >
 {t('confirm')}
 </AlertDialogAction>
 </AlertDialogFooter>
 </AlertDialogContent>
 </AlertDialog>
 </>
 );
};

export default ModalRawMaterial;
