'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetItemByCategory } from '@/hooks/inventory/items/item/useGetItemByCategory';

import EndProductsTable from '@/components/apps/inventory/items/end_product/_components/end-product-tabel';
import ModalEndProduct from '@/components/apps/inventory/items/end_product/_components/modal-end-product';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm, setPkid } from '@/store/themeConfigSlice';

import {
 getCanDeleteAllByRouter,
 getCanUpdateAllByRouter,
} from '@/constant/access_helper';

const ComponentsEndProducts = () => {
 const { t } = getTranslation();
 const dispatch = useDispatch();
 const modalForm = useSelector(
 (state: IRootState) => state.themeConfig.modalForm,
 );
 const modalEdit = useSelector(
 (state: IRootState) => state.themeConfig.modalEdit,
 );
 const { data: listCategory, isLoading, refetch } = useGetItemByCategory(1);

 const handleSetModal = (isOpen: boolean) => {
 dispatch(setModalForm(isOpen));
 };

 const handleSetModalEdit = (isOpen: boolean) => {
 dispatch(setModalEdit(isOpen));
 };

 const handleCreate = () => {
 dispatch(setModalForm(true));
 };

 const handleEdit = (id: number) => {
 dispatch(setPkid(id));
 dispatch(setModalEdit(true));
 };

 return (
 <div className='pt-[5px] space-y-6'>
 {/* Page header */}
 <div className='flex items-center justify-between border-l-4 border-[var(--add-save-button)] pl-4'>
 <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
 <div className='space-y-1'>
 <h1 className='text-xl font-bold text-[var(--font-teks-tebal)]'>
 {t('end_product_title', { defaultValue: 'End Product' })}
 </h1>
 <p className='text-sm text-[var(--font-teks-standar)]'>
 {t('end_product_description', {
 defaultValue:
 'Manage finished goods, prices, and tax/unit settings.',
 })}
 </p>
 </div>
 </div>
 </div>

 <div className='relative flex h-full flex-col gap-5 sm:h-[calc(100vh_-_200px)]'>
 <EndProductsTable
 data={listCategory}
 isLoading={isLoading}
 refetch={refetch}
 canDelete={getCanDeleteAllByRouter('Item')}
 canUpdate={getCanUpdateAllByRouter('Item')}
 onCreate={handleCreate}
 onEdit={handleEdit}
 />
 </div>

 <ModalEndProduct
 modal={modalForm}
 modalEdit={modalEdit}
 setModal={handleSetModal}
 setModalEdit={handleSetModalEdit}
 refetch={refetch}
 />
 </div>
 );
};

export default ComponentsEndProducts;
