'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetAllTransferRequest } from '@/hooks/hrm/transfer_request/useGetAllTransferRequest';

import { IRootState } from '@/store';
import { setModalForm } from '@/store/themeConfigSlice';

import { TransferRequestProperty } from '@/helpers/utils/hrm/transfer_request';

import ModalTransferRequest from './_components/modal-transfer-request';
import TransferRequestTable from './_components/transfer-request-table';

const ComponentTransferRequest = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );

  // TODO: Get current user ID from authentication context/store
  const currentUserId = 1; // Replace with actual user ID from auth

  const {
    data: listTransfer,
    isLoading,
    refetch,
  } = useGetAllTransferRequest() as {
    data?: { data: TransferRequestProperty[] };
    isLoading: boolean;
    refetch: () => void;
  };

  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => dispatch(setModalForm(true))}
      >
        Add New Transfer Request
      </button>
      <ModalTransferRequest
        modal={modalForm}
        setModal={val => dispatch(setModalForm(val))}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <TransferRequestTable
          data={listTransfer?.data}
          permission='R U D'
          isLoading={isLoading}
          refetch={refetch}
          currentUserId={currentUserId}
        />
      </div>
    </div>
  );
};

export default ComponentTransferRequest;
