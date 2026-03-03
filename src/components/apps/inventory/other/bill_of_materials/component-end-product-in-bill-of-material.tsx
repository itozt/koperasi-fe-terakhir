'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetAllItemForDropdownByCategory } from '@/hooks/inventory/items/item/useGetAllItemForDropdownByCategory';

import ModalBillOfMaterial from '@/components/apps/inventory/other/bill_of_materials/_components/modal-bill-of-material';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import {
  getCanCreateAllByRouter,
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';

import EndProductInBillOfMaterialTable from './_components/end-product-table';

const ComponentsEndProductBillOfMaterial = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const {
    data: listEndProduct,
    isLoading,
    refetch,
  } = useGetAllItemForDropdownByCategory(1);
  const handleSetModal = (isOpen: boolean) => {
    dispatch(setModalForm(isOpen));
  };
  const handleSetModalEdit = (isOpen: boolean) => {
    dispatch(setModalEdit(isOpen));
  };
  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => dispatch(setModalForm(true))}
        disabled={!getCanCreateAllByRouter('Bill of Materials')}
      >
        New End Product
      </button>
      <ModalBillOfMaterial
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5 '>
        <EndProductInBillOfMaterialTable
          data={listEndProduct}
          isLoading={isLoading}
          refetch={refetch}
          canDelete={getCanDeleteAllByRouter('Bill of Materials')}
          canUpdate={getCanUpdateAllByRouter('Bill of Materials')}
        />
      </div>
    </div>
  );
};

export default ComponentsEndProductBillOfMaterial;
