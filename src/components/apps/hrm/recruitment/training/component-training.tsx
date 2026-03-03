'use client';

import { useDispatch, useSelector } from 'react-redux';

import { useGetAllTraining } from '@/hooks/hrm/training/useGetAllTraining';

import { IRootState } from '@/store';
import { setModalForm } from '@/store/themeConfigSlice';

import ModalTraining from './_components/modal-training';
import TrainingTable from './_components/training-table';

const ComponentTraining = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const { data, isLoading, refetch } = useGetAllTraining();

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
        Add New Training
      </button>
      <ModalTraining
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <TrainingTable
          data={data?.data}
          isLoading={isLoading}
          refetch={refetch}
        />
      </div>
    </div>
  );
};

export default ComponentTraining;
