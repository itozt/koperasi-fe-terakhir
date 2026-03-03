'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetItemByCategory } from '@/hooks/inventory/items/item/useGetItemByCategory';

import ModalOperationalSupplies from '@/components/apps/inventory/items/operational_supplies/_components/modal-operational-supplies';
import OperationalSuppliesTable from '@/components/apps/inventory/items/operational_supplies/_components/operational-supplies-tabel';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';

const ComponentsOperationalSupplies = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const { data: listCategory, isLoading, refetch } = useGetItemByCategory(5);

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
        Add New Operational Supplies
      </button>
      <ModalOperationalSupplies
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <OperationalSuppliesTable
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

export default ComponentsOperationalSupplies;
