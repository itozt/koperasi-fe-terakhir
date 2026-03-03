import { Package } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetItemByPkid } from '@/hooks/inventory/items/item/useGetItemByPkid';

import {
 Dialog,
 DialogContent,
 DialogHeader,
 DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

import { formatCurrencyDisplay } from '@/helpers/utils/common/sanitazion';

interface EndProductDetailModalProps {
 open: boolean;
 onOpenChange: (open: boolean) => void;
 id: number | null;
}

const InfoItem = ({
 label,
 value,
 isLoading,
 mono,
}: {
 label: string;
 value: React.ReactNode;
 isLoading: boolean;
 mono?: boolean;
}) => (
 <div className='flex flex-col gap-1.5'>
 <span className='text-[10px] font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {label}
 </span>
 {isLoading ? (
 <Skeleton className='h-5 w-3/4' />
 ) : (
 <div
 className={cn(
 'text-sm font-semibold text-[var(--font-teks-tebal)]',
 mono && 'font-mono',
 )}
 >
 {value || '-'}
 </div>
 )}
 </div>
);

const SectionHeader = ({ title }: { title: string }) => (
 <div className='flex items-center gap-3'>
 <div className='h-4 w-1 rounded-full bg-[var(--add-save-button)]' />
 <h3 className='font-bold text-[var(--font-teks-tebal)]'>{title}</h3>
 </div>
);

const EndProductDetailModal: React.FC<EndProductDetailModalProps> = ({
 open,
 onOpenChange,
 id,
}) => {
 const { t } = useTranslation();
 // Only fetch when modal is open AND id is valid (not null/undefined/0)
 const shouldFetch = open && !!id && Number(id) > 0;
 const { data, isLoading, refetch } = useGetItemByPkid(id || 0, shouldFetch);

 // Refetch whenever id changes and modal is open
 React.useEffect(() => {
 if (shouldFetch) {
 refetch();
 }
 }, [id, open, shouldFetch, refetch]);

 const handleOpenChange = (newOpen: boolean) => {
 onOpenChange(newOpen);
 // Optional: Clear state when modal closes
 if (!newOpen) {
 // Could add delay to allow animation to complete
 setTimeout(() => {
 // State will be cleared by parent
 }, 200);
 }
 };

 const formatPrice = (
 price: number | null | undefined,
 currencyCode?: string,
 ): React.ReactNode => {
 if (price === null || price === undefined) return '-';
 return formatCurrencyDisplay(
 Number(price),
 currencyCode || data?.currency?.code || data?.currency_code || 'IDR',
 );
 };

 const getStatusBadge = (status: boolean | null | undefined) => {
 if (status === null || status === undefined) return null;
 return (
 <div
 className={cn(
 'flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm',
 status
 ? 'bg-green-100 text-green-700 border border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800'
 : 'bg-red-100 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800',
 )}
 >
 <div
 className={cn(
 'h-1.5 w-1.5 rounded-full',
 status ? 'bg-green-500' : 'bg-red-500',
 )}
 />
 {status ? t('active') : t('inactive')}
 </div>
 );
 };

 return (
 <Dialog open={open} onOpenChange={handleOpenChange}>
 <DialogContent className='flex max-h-[85vh] w-full max-w-4xl flex-col gap-0 overflow-hidden p-0'>
 {/* Header */}
 <DialogHeader className='shrink-0 border-b border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] px-8 py-6 dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)]'>
 <div className='flex items-center gap-4'>
 <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--add-save-button)]/10 border border-[var(--add-save-button)]/20 shadow-sm'>
 <Package className='h-7 w-7 text-[var(--add-save-button)]' />
 </div>
 <div className='flex flex-1 flex-col gap-1'>
 <div className='flex items-center justify-between'>
 <DialogTitle className='text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('end_product_detail_title', {
 defaultValue: 'End Product Details',
 })}
 </DialogTitle>
 {getStatusBadge(data?.status)}
 </div>
 <div className='text-sm font-mono font-medium text-[var(--font-teks-tipis)] uppercase tracking-tight'>
 {isLoading ? (
 <Skeleton className='h-4 w-48' />
 ) : (
 data?.code || '-'
 )}
 </div>
 </div>
 </div>
 </DialogHeader>

 {/* Scrollable Content */}
 <div className='flex-1 overflow-y-auto bg-white p-6 dark:bg-[var(--color-background-panel)]'>
 <div className='flex flex-col gap-8'>
 {/* General Information */}
 <div className='flex flex-col gap-6'>
 <SectionHeader
 title={t('end_product_detail_general', {
 defaultValue: 'General Information',
 })}
 />
 <div className='grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-3 lg:grid-cols-4 px-4'>
 <InfoItem
 label={t('end_product_name', { defaultValue: 'Name' })}
 value={data?.name}
 isLoading={isLoading}
 />
 <InfoItem
 label={t('end_product_sku', { defaultValue: 'SKU' })}
 value={data?.sku}
 isLoading={isLoading}
 />
 <InfoItem
 label={t('end_product_barcode', { defaultValue: 'Barcode' })}
 value={data?.barcode}
 mono
 isLoading={isLoading}
 />
 <InfoItem
 label={t('end_product_weight', { defaultValue: 'Weight' })}
 value={data?.weight ? `${data.weight} kg` : '-'}
 isLoading={isLoading}
 />
 <InfoItem
 label={t('end_product_dimensions', {
 defaultValue: 'Dimensions',
 })}
 value={data?.dimensions || '-'}
 isLoading={isLoading}
 />
 <InfoItem
 label={t('category', { defaultValue: 'Category' })}
 value={data?.item_category?.name || '-'}
 isLoading={isLoading}
 />
 <InfoItem
 label={t('end_product_col_unit', { defaultValue: 'Unit' })}
 value={data?.unit?.name || '-'}
 isLoading={isLoading}
 />
 </div>
 </div>

 <Separator />

 {/* Pricing */}
 <div className='flex flex-col gap-6'>
 <SectionHeader
 title={t('end_product_pricing', { defaultValue: 'Pricing' })}
 />
 <div className='grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-3 px-4'>
 <InfoItem
 label={t('end_product_purchase_price', {
 defaultValue: 'Purchase Price',
 })}
 value={formatPrice(
 data?.purchase_price,
 data?.currency?.code,
 )}
 isLoading={isLoading}
 />
 <InfoItem
 label={t('end_product_selling_price', {
 defaultValue: 'Selling Price',
 })}
 value={formatPrice(data?.selling_price, data?.currency?.code)}
 isLoading={isLoading}
 />
 <InfoItem
 label={t('end_product_currency', {
 defaultValue: 'Currency',
 })}
 value={data?.currency?.code || data?.currency_code || '-'}
 isLoading={isLoading}
 />
 </div>
 </div>

 <Separator />

 {/* Taxation */}
 {data?.tax && (
 <div className='flex flex-col gap-6'>
 <SectionHeader
 title={t('end_product_tax_section', {
 defaultValue: 'Taxation',
 })}
 />
 <div className='grid grid-cols-2 gap-x-8 gap-y-6 md:grid-cols-3 px-4'>
 <InfoItem
 label={t('end_product_tax_name', {
 defaultValue: 'Tax Name',
 })}
 value={data.tax.name}
 isLoading={isLoading}
 />
 <InfoItem
 label={t('end_product_tax_rate', {
 defaultValue: 'Rate',
 })}
 value={`${data.tax.rate}%`}
 isLoading={isLoading}
 />
 </div>
 </div>
 )}

 <Separator />

 {/* Description */}
 <div className='flex flex-col gap-4'>
 <SectionHeader
 title={t('end_product_detail_description', {
 defaultValue: 'Description',
 })}
 />
 <div className='px-4'>
 {isLoading ? (
 <Skeleton className='h-20 w-full' />
 ) : (
 <p className='text-sm text-[var(--font-teks-standar)] leading-relaxed whitespace-pre-wrap font-medium'>
 {data?.description ||
 t('no_description', {
 defaultValue: 'No description provided.',
 })}
 </p>
 )}
 </div>
 </div>
 </div>
 </div>
 </DialogContent>
 </Dialog>
 );
};

export default EndProductDetailModal;
