'use client';
import { Plus } from 'lucide-react';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetItemByCategory } from '@/hooks/inventory/items/item/useGetItemByCategory';

import IntermediateGoodsTable from '@/components/apps/inventory/items/intermediate_goods/_components/intermediate-goods-table';
import ModalIntermediateGoods from '@/components/apps/inventory/items/intermediate_goods/_components/modal-intermediate-goods';
import { Button } from '@/components/ui/button';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm, setPkid } from '@/store/themeConfigSlice';

import {
 getCanCreateAllByRouter,
 getCanDeleteAllByRouter,
 getCanUpdateAllByRouter,
} from '@/constant/access_helper';

const ComponentsIntermediateGoods = () => {
 const { t } = getTranslation();
 const dispatch = useDispatch();
 const modalForm = useSelector(
 (state: IRootState) => state.themeConfig.modalForm,
 );
 const modalEdit = useSelector(
 (state: IRootState) => state.themeConfig.modalEdit,
 );
 const { data: listCategory, isLoading, refetch } = useGetItemByCategory(3);

 const handleSetModal = (isOpen: boolean) => {
 dispatch(setModalForm(isOpen));
 };

 const handleSetModalEdit = (isOpen: boolean) => {
 dispatch(setModalEdit(isOpen));
 };

 return (
 <div className='pt-[5px] flex flex-col gap-5'>
 {/* Premium Header */}
 <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
 <div className='flex flex-col gap-1 md:flex-row md:items-center md:gap-3'>
 <h1 className='text-2xl font-bold text-[var(--font-teks-tebal)]'>
 {t('intermediate_good_title')}
 </h1>
 <div className='flex items-center gap-2 text-sm font-medium text-[var(--font-teks-tipis)]'>
 <span className='h-1 w-1 rounded-full bg-[var(--garis-tabel-stroke-button)]' />
 <span>{t('inventory')}</span>
 <span className='h-1 w-1 rounded-full bg-[var(--garis-tabel-stroke-button)]' />
 <span>{t('items')}</span>
 </div>
 </div>

 <div className='flex items-center gap-3'>
 <Button
 onClick={() => handleSetModal(true)}
 disabled={!getCanCreateAllByRouter('Item')}
 className='flex items-center gap-2 rounded-xl bg-[var(--add-save-button)] px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-[var(--add-save-button)]/20 transition-all hover:brightness-110 hover:shadow-[var(--add-save-button)]/30 dark:shadow-none'
 >
 <Plus className='h-4 w-4' />
 <span>{t('intermediate_good_add_button')}</span>
 </Button>
 </div>
 </div>

 <ModalIntermediateGoods
 modal={modalForm}
 modalEdit={modalEdit}
 setModal={handleSetModal}
 setModalEdit={handleSetModalEdit}
 refetch={refetch}
 />

 <div className='h-full min-h-[400px] w-full'>
 <IntermediateGoodsTable
 data={listCategory}
 isLoading={isLoading}
 refetch={refetch}
 canDelete={getCanDeleteAllByRouter('Item')}
 canUpdate={getCanUpdateAllByRouter('Item')}
 onEdit={id => {
 dispatch(setPkid(id));
 handleSetModalEdit(true);
 }}
 />
 </div>
 </div>
 );
};

export default ComponentsIntermediateGoods;
