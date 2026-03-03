'use client';

import { useGetItemByPkid } from '@/hooks/inventory/items/item/useGetItemByPkid';

import RawMaterialDetailComponent from '@/components/apps/inventory/items/raw_material/_components/detail-page';

interface IRawMaterialDetail {
 pkid: number;
}

const ComponentRawMaterialDetail = ({ pkid }: IRawMaterialDetail) => {
 // Reuse the data when availalble
 const { data: rawMaterialDetail, isLoading } = useGetItemByPkid(pkid);

 return (
 <div className='space-y-5'>
 <div className='relative flex flex-col gap-5'>
 {isLoading ? (
 <div className='flex h-64 items-center justify-center rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-white shadow-sm dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)]'>
 <div className='flex flex-col items-center gap-3'>
 <div className='h-8 w-8 animate-spin rounded-full border-4 border-[var(--add-save-button)] border-t-transparent'></div>
 <p className='text-sm font-medium text-[var(--font-teks-tipis)]'>Loading...</p>
 </div>
 </div>
 ) : (
 <RawMaterialDetailComponent data={rawMaterialDetail} />
 )}
 </div>
 </div>
 );
};

export default ComponentRawMaterialDetail;
