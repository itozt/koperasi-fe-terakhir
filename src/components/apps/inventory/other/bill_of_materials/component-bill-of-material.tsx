'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetAllBillOfMaterialByItemEndProductPkid } from '@/hooks/inventory/bill_of_material/useGetAllBillOfMaterialByItemEndProductPkid';

import ModalBillOfMaterial from '@/components/apps/inventory/other/bill_of_materials/_components/modal-bill-of-material';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import BillOfMaterialTable from './_components/bill-of-material-table';
const ComponentsBillOfMaterial = (props: { pkid: number }) => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const {
    data: listBillOfMaterial,
    isLoading,
    refetch,
  } = useGetAllBillOfMaterialByItemEndProductPkid(props.pkid);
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
      >
        New Bill Of Material
      </button>
      <ModalBillOfMaterial
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5 '>
        <BillOfMaterialTable
          data={listBillOfMaterial}
          isLoading={isLoading}
          refetch={refetch}
        />
      </div>
    </div>
  );
};

export default ComponentsBillOfMaterial;
