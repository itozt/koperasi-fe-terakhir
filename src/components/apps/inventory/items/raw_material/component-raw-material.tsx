'use client';

import { Package, Plus } from 'lucide-react';
import React, { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetItemByCategory } from '@/hooks/inventory/items/item/useGetItemByCategory';

import ModalRawMaterial from '@/components/apps/inventory/items/raw_material/_components/modal-raw-material';
import RawMaterialTable from '@/components/apps/inventory/items/raw_material/_components/raw-material-table';
import { Button } from '@/components/ui/button';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm, setPkid } from '@/store/themeConfigSlice';

import {
 getCanCreateAllByRouter,
 getCanDeleteAllByRouter,
 getCanUpdateAllByRouter,
} from '@/constant/access_helper';

const ComponentsRawMaterial = () => {
 const { t } = getTranslation();
 const dispatch = useDispatch();
 const modalForm = useSelector(
 (state: IRootState) => state.themeConfig.modalForm,
 );
 const modalEdit = useSelector(
 (state: IRootState) => state.themeConfig.modalEdit,
 );
 const { data: listCategory, isLoading, refetch } = useGetItemByCategory(2);

 const handleSetModal = React.useCallback(
 (isOpen: boolean) => {
 dispatch(setModalForm(isOpen));
 },
 [dispatch],
 );

 const handleSetModalEdit = React.useCallback(
 (isOpen: boolean) => {
 dispatch(setModalEdit(isOpen));
 },
 [dispatch],
 );

 const handleCreate = React.useCallback(() => {
 dispatch(setModalForm(true));
 }, [dispatch]);

 const handleEdit = React.useCallback(
 (id: number) => {
 dispatch(setPkid(id));
 dispatch(setModalEdit(true));
 },
 [dispatch],
 );

 const toolbar = useMemo(
 () => (
 <div className='flex items-center gap-2'>
 <div className='h-8 w-px bg-[var(--garis-tabel-stroke-button)] dark:bg-[var(--background-tabel)] mx-1 hidden sm:block' />
 <Button
 onClick={handleCreate}
 disabled={!getCanCreateAllByRouter('Item')}
 size='sm'
 className='h-9 bg-[var(--add-save-button)] px-3 sm:px-4 font-bold text-white hover:brightness-110 dark:bg-[var(--add-save-button)] dark:hover:brightness-110 shadow-sm'
 >
 <Plus className='mr-0 sm:mr-2 h-4 w-4' />
 <span className='hidden sm:inline'>{t('raw_material_create')}</span>
 </Button>
 </div>
 ),
 [t, handleCreate],
 );

 return (
 <div className='pt-[5px] space-y-6'>
 {/* Page header */}
 <div className='flex items-center justify-between border-l-4 border-[var(--add-save-button)] pl-4'>
 <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
 <div className='flex items-center gap-4'>
 <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--add-save-button)]/10 text-[var(--add-save-button)] dark:text-[var(--add-save-button)]'>
 <Package className='h-6 w-6' />
 </div>
 <div className='space-y-1'>
 <h1 className='text-2xl font-bold tracking-tight text-[var(--font-teks-tebal)]'>
 {t('raw_material_title')}
 </h1>
 <p className='text-sm font-medium text-[var(--font-teks-tipis)]'>
 {t('raw_material_description')}
 </p>
 </div>
 </div>
 </div>
 </div>

 <div className='relative flex h-full flex-col gap-5 sm:h-[calc(100vh_-_200px)]'>
 <RawMaterialTable
 data={listCategory}
 isLoading={isLoading}
 refetch={refetch}
 canDelete={getCanDeleteAllByRouter('Item')}
 canUpdate={getCanUpdateAllByRouter('Item')}
 onEdit={handleEdit}
 rightSection={toolbar}
 />
 </div>

 <ModalRawMaterial
 modal={modalForm}
 modalEdit={modalEdit}
 setModal={handleSetModal}
 setModalEdit={handleSetModalEdit}
 refetch={refetch}
 />
 </div>
 );
};

export default ComponentsRawMaterial;
