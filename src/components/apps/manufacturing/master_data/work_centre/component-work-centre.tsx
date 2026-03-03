'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGenerateCSVWorkCenter } from '@/hooks/manufacturing/work_centre/useGenerateCSVWorkCenter';
import { useGetAllWorkCenter } from '@/hooks/manufacturing/work_centre/useGetAllWorkCenter';

import ModalWorkCentre from '@/components/apps/manufacturing/master_data/work_centre/_components/modal-work-centre';
import WorkCentreTable from '@/components/apps/manufacturing/master_data/work_centre/_components/work-centre-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentsWorkCentre = () => {
  const dispatch = useDispatch();

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const { data: listWorkcentre, isLoading, refetch } = useGetAllWorkCenter();
  const { generateCSV } = useGenerateCSVWorkCenter();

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
        Add New Work Centre
      </button>
      <ModalWorkCentre
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <WorkCentreTable
          data={listWorkcentre}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={generateCSV}
        />
      </div>
    </div>
  );
};

export default ComponentsWorkCentre;
