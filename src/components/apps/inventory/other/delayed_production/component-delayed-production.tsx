'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetAllAsset } from '@/hooks/fixed_asset/asset_registration/useGetAllAsset';

import ModalRegisterAsset from '@/components/apps/asset/asset_registration/_components/modal-register-asset';
import RegistrationTable from '@/components/apps/asset/asset_registration/_components/registration-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';
const ComponentsDelayedProduction = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const { data: listAsset, isLoading, refetch } = useGetAllAsset();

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
        New Asset Additional
      </button>
      <ModalRegisterAsset
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5 '>
        <RegistrationTable
          data={listAsset}
          isLoading={isLoading}
          refetch={refetch}
        />
      </div>
    </div>
  );
};

export default ComponentsDelayedProduction;
