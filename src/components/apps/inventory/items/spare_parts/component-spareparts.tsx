'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetItemByCategory } from '@/hooks/inventory/items/item/useGetItemByCategory';

import ModalSpareparts from '@/components/apps/inventory/items/spare_parts/_components/modal-spareparts';
import SparepartsTable from '@/components/apps/inventory/items/spare_parts/_components/spareparts-tabel';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

const ComponentsSpareparts = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const { data: listCategory, isLoading, refetch } = useGetItemByCategory(6);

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
        Add New Spareparts
      </button>
      <ModalSpareparts
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <SparepartsTable
          data={listCategory}
          isLoading={isLoading}
          refetch={refetch}
          canUpdate={getCanCreateAllByRouter('Item')}
          canDelete={getCanCreateAllByRouter('Item')}
        />
      </div>
    </div>
  );
};

export default ComponentsSpareparts;
