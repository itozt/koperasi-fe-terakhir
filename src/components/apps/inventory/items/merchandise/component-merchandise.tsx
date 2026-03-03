'use client';

import { Plus } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';

import { useGetItemByCategory } from '@/hooks/inventory/items/item/useGetItemByCategory';

import MerchandiseTable from '@/components/apps/inventory/items/merchandise/_components/merchandise-tabel';
import ModalMerchandise from '@/components/apps/inventory/items/merchandise/_components/modal-merchandise';
import { Button } from '@/components/ui/button';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import {
 getCanCreateAllByRouter,
 getCanDeleteAllByRouter,
 getCanUpdateAllByRouter,
} from '@/constant/access_helper';

const ComponentsMerchandise = () => {
 const { t } = useTranslation();
 const dispatch = useDispatch();
 const modalForm = useSelector(
 (state: IRootState) => state.themeConfig.modalForm,
 );
 const modalEdit = useSelector(
 (state: IRootState) => state.themeConfig.modalEdit,
 );

 // Merchandise is category 4
 const { data: listCategory, isLoading, refetch } = useGetItemByCategory(4);

 const handleSetModal = (isOpen: boolean) => {
 dispatch(setModalForm(isOpen));
 };

 const handleSetModalEdit = (isOpen: boolean) => {
 dispatch(setModalEdit(isOpen));
 };

 return (
 <div className='pt-[5px] flex flex-col gap-6 p-1'>
 {/* Premium Header */}
 <div className='flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm border border-[var(--garis-tabel-stroke-button)]'>
 <div className='flex items-center justify-between'>
 <div className='flex flex-col gap-1'>
 <div className='flex items-center gap-2 text-sm text-[var(--font-teks-tipis)]'>
 <span className='hover:text-[var(--add-save-button)] cursor-pointer transition-colors'>
 Inventory
 </span>
 <span>/</span>
 <span className='hover:text-[var(--add-save-button)] cursor-pointer transition-colors'>
 Items
 </span>
 <span>/</span>
 <span className='text-[var(--add-save-button)] font-medium whitespace-nowrap'>
 {t('merchandise')}
 </span>
 </div>
 <h1 className='text-2xl font-bold text-[var(--font-teks-tebal)] tracking-tight'>
 {t('merchandise')}
 </h1>
 </div>

 {getCanCreateAllByRouter('Item') && (
 <Button
 onClick={() => handleSetModal(true)}
 className='bg-[var(--add-save-button)] hover:brightness-110 text-white shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98]'
 >
 <Plus className='mr-2 h-4 w-4' />
 {t('add_new_merchandise')}
 </Button>
 )}
 </div>
 </div>

 <ModalMerchandise
 modal={modalForm}
 modalEdit={modalEdit}
 setModal={handleSetModal}
 setModalEdit={handleSetModalEdit}
 refetch={refetch}
 />

 <div className='relative flex h-full flex-col gap-5'>
 <MerchandiseTable
 data={listCategory}
 isLoading={isLoading}
 refetch={refetch}
 canDelete={getCanDeleteAllByRouter('Item')}
 canUpdate={getCanUpdateAllByRouter('Item')}
 />
 </div>
 </div>
 );
};

export default ComponentsMerchandise;
