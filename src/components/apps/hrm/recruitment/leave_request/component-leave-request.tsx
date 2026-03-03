'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetAllLeaveRequest } from '@/hooks/hrm/leave_request/useGetAllLeaveRequest';

import { IRootState } from '@/store';
import { setModalForm } from '@/store/themeConfigSlice';

import LeaveRequestTable from './_components/leave-request-table';
import ModalLeaveRequest from './_components/modal-leave-request';

const ComponentLeaveRequest = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const { data: listLeave, isLoading, refetch } = useGetAllLeaveRequest();

  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => dispatch(setModalForm(true))}
      >
        Add New Leave Request
      </button>
      <ModalLeaveRequest
        modal={modalForm}
        setModal={val => dispatch(setModalForm(val))}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <LeaveRequestTable
          data={listLeave?.data}
          permission='R U D'
          isLoading={isLoading}
          refetch={refetch}
        />
      </div>
    </div>
  );
};

export default ComponentLeaveRequest;
