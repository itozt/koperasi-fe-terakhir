'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetItemByCategory } from '@/hooks/inventory/items/item/useGetItemByCategory';

import ConsumeablesTable from '@/components/apps/inventory/items/consumeables/_components/consumeables-tabel';
import ModalConsumeable from '@/components/apps/inventory/items/consumeables/_components/modal-consumeables';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';

const ComponentsConsumeables = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const { data: listCategory, isLoading, refetch } = useGetItemByCategory(7);

  const handleSetModal = (isOpen: boolean) => {
    dispatch(setModalForm(isOpen));
  };

  const handleSetModalEdit = (isOpen: boolean) => {
    dispatch(setModalEdit(isOpen));
  };

  return (
    <div className='pt-[5px] space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => handleSetModal(true)}
        disabled={!getCanCreateAllByRouter('Item')}
      >
        Add New Consumeables
      </button>
      <ModalConsumeable
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <ConsumeablesTable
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

export default ComponentsConsumeables;
