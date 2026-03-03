'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetAllRecruitmentRequest } from '@/hooks/hrm/recruitment_request/useGetAllRecruitmentRequest';

import ModalRecruitmentRequest from '@/components/apps/hrm/recruitment/recruitment_request/_components/modal-recruitment-request';
import RecruitmentRequestTable from '@/components/apps/hrm/recruitment/recruitment_request/_components/recruitment-request-table';

import { IRootState } from '@/store';
import { setModalForm } from '@/store/themeConfigSlice';

const ComponentsRecruitmentRequest = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const {
    data: listCategory,
    isLoading,
    refetch,
  } = useGetAllRecruitmentRequest();
  const handleSetModal = (isOpen: boolean) => {
    dispatch(setModalForm(isOpen));
  };
  return (
    <div className='space-y-5'>
      <button
        type='button'
        className='btn btn-primary'
        onClick={() => dispatch(setModalForm(true))}
      >
        Add New Recruitment Request
      </button>
      <ModalRecruitmentRequest
        modal={modalForm}
        // modalEdit={modalEdit}
        setModal={handleSetModal}
        // setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <RecruitmentRequestTable
          data={listCategory?.data}
          permission={`
            R
            U
            D
            ${listCategory?.headers.can_update === 'true' ? 'U' : ''}
            ${listCategory?.headers.can_delete === 'true' ? 'D' : ''}
          `}
          isLoading={isLoading}
          refetch={refetch}
        />
      </div>
    </div>
  );
};

export default ComponentsRecruitmentRequest;
