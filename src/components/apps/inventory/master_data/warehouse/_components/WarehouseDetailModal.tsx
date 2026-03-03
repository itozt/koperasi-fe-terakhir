import { Building2, Globe, Hash, MapPin, Phone } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { useGetWarehouseByPkid } from '@/hooks/inventory/master_data/warehouse/useGetWarehouseByPkid';

import {
 Dialog,
 DialogContent,
 DialogHeader,
 DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

interface WarehouseDetailModalProps {
 open: boolean;
 onOpenChange: (open: boolean) => void;
 id: number | null;
}

const WarehouseDetailModal: React.FC<WarehouseDetailModalProps> = ({
 open,
 onOpenChange,
 id,
}) => {
 const { t } = useTranslation();
 // Using the hook with generic pkid, enabling only when open and id exists
 const isEnabled = !!(open && id);
 const { data: warehouse, isLoading } = useGetWarehouseByPkid(
 id ?? 0,
 isEnabled,
 );

 if (!open) return null;

 return (
 <Dialog open={open} onOpenChange={onOpenChange}>
 <DialogContent className='max-w-4xl max-h-[90vh] flex flex-col p-0 overflow-hidden gap-0'>
 <DialogHeader className='px-6 py-5 border-b border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] shrink-0'>
 <div className='flex items-center gap-3'>
 <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--add-save-button)]'>
 <Building2 className='h-6 w-6 text-white' />
 </div>
 <div className='flex-1'>
 <DialogTitle className='text-2xl font-bold text-[var(--font-teks-tebal)]'>
 {t('warehouse_details') || 'Warehouse Details'}
 </DialogTitle>
 <div className='flex items-center gap-2 mt-1'>
 <p className='text-base font-medium text-[var(--font-teks-tipis)]'>
 {warehouse?.name || '-'}
 </p>
 </div>
 </div>
 </div>
 </DialogHeader>

 <div className='p-6 bg-[var(--color-background-panel)] flex-1 overflow-y-auto'>
 {isLoading ? (
 <div className='space-y-6'>
 <div className='grid grid-cols-2 gap-4'>
 <Skeleton className='h-24 w-full rounded-xl' />
 <Skeleton className='h-24 w-full rounded-xl' />
 </div>
 <Skeleton className='h-48 w-full rounded-xl' />
 </div>
 ) : warehouse ? (
 <div className='space-y-6'>
 {/* Main Information Cards */}
 <div className='grid grid-cols-1 md:grid-cols-2 gap-5 rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] p-6 shadow-sm'>
 {/* Name */}
 <div className='flex items-start gap-3'>
 <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-[var(--garis-tabel-stroke-button)] shadow-sm'>
 <Building2 className='h-4 w-4 text-[var(--font-teks-standar)]' />
 </div>
 <div className='flex-1'>
 <p className='text-xs font-bold uppercase tracking-wide text-[var(--font-teks-tipis)]'>
 {t('name')}
 </p>
 <p className='mt-1 text-base font-semibold text-[var(--font-teks-tebal)]'>
 {warehouse.name}
 </p>
 </div>
 </div>

 {/* Contact Number */}
 <div className='flex items-start gap-3'>
 <div className='mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-[var(--garis-tabel-stroke-button)] shadow-sm'>
 <Phone className='h-4 w-4 text-[var(--font-teks-standar)]' />
 </div>
 <div className='flex-1'>
 <p className='text-xs font-bold uppercase tracking-wide text-[var(--font-teks-tipis)]'>
 {t('contact_number')}
 </p>
 <p className='mt-1 text-base font-mono font-medium text-[var(--font-teks-tebal)]'>
 {warehouse.contact_number || '-'}
 </p>
 </div>
 </div>
 </div>

 {/* Location Details */}
 <div className='rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-white p-6 shadow-sm'>
 <div className='mb-4 flex items-center gap-2'>
 <MapPin className='h-5 w-5 text-[var(--add-save-button)]' />
 <h3 className='font-bold text-lg text-[var(--font-teks-tebal)]'>
 {t('location_details') || 'Location Details'}
 </h3>
 </div>

 <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-y-6 gap-x-8'>
 {/* Address */}
 <div className='col-span-full'>
 <p className='text-xs font-bold uppercase tracking-wide text-[var(--font-teks-tipis)] mb-1'>
 {t('address')}
 </p>
 <p className='text-base font-medium text-[var(--font-teks-tebal)] leading-relaxed'>
 {warehouse.address}
 </p>
 </div>

 {/* City */}
 <div>
 <p className='text-xs font-bold uppercase tracking-wide text-[var(--font-teks-tipis)] mb-1'>
 {t('city')}
 </p>
 <p className='text-base font-medium text-[var(--font-teks-tebal)]'>
 {warehouse.city}
 </p>
 </div>

 {/* Province/State */}
 <div>
 <p className='text-xs font-bold uppercase tracking-wide text-[var(--font-teks-tipis)] mb-1'>
 {t('province')}
 </p>
 <p className='text-base font-medium text-[var(--font-teks-tebal)]'>
 {warehouse.state}
 </p>
 </div>

 {/* Country */}
 <div className='flex items-center gap-3'>
 <div className='flex h-10 w-10 items-center justify-center rounded-full bg-[var(--background-tabel)]'>
 <Globe className='h-5 w-5 text-[var(--font-teks-standar)]' />
 </div>
 <div>
 <p className='text-xs font-bold uppercase tracking-wide text-[var(--font-teks-tipis)] mb-0.5'>
 {t('country')}
 </p>
 <p className='text-base font-medium text-[var(--font-teks-tebal)]'>
 {warehouse.country}
 </p>
 </div>
 </div>

 {/* Postal Code */}
 <div className='flex items-center gap-3'>
 <div className='flex h-10 w-10 items-center justify-center rounded-full bg-[var(--background-tabel)]'>
 <Hash className='h-5 w-5 text-[var(--font-teks-standar)]' />
 </div>
 <div>
 <p className='text-xs font-bold uppercase tracking-wide text-[var(--font-teks-tipis)] mb-0.5'>
 {t('postal_code')}
 </p>
 <p className='text-base font-mono font-bold text-[var(--font-teks-tebal)]'>
 {warehouse.postal_code}
 </p>
 </div>
 </div>
 </div>
 </div>
 </div>
 ) : (
 <div className='flex h-64 flex-col items-center justify-center text-center'>
 <div className='rounded-full bg-[var(--background-tabel)] p-4 dark:bg-[var(--background-tabel)]'>
 <Building2 className='h-8 w-8 text-[var(--font-teks-tipis)]' />
 </div>
 <h3 className='mt-4 text-lg font-semibold text-[var(--font-teks-tebal)]'>
 {t('no_data_found')}
 </h3>
 <p className='text-sm text-[var(--font-teks-tipis)]'>
 {t('warehouse_not_found_desc') ||
 'Warehouse information could not be found.'}
 </p>
 </div>
 )}
 </div>
 </DialogContent>
 </Dialog>
 );
};

export default WarehouseDetailModal;
