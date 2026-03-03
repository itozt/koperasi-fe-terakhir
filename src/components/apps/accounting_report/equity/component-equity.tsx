'use client';

import { useDispatch, useSelector } from 'react-redux';

import ActionComponent from '@/components/apps/accounting_report/equity/_components/action-component';

import { IRootState } from '@/store';
import { setModalForm } from '@/store/themeConfigSlice';

import ModalInputEquity from './_components/model-input-equity';

const ComponentsEquity = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );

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
        Show Income Statement Data
      </button>
      <ModalInputEquity modal={modalForm} setModal={handleSetModal} />
      <div className='relative flex h-full flex-col gap-5'>
        <ActionComponent />
      </div>
    </div>
  );
};

export default ComponentsEquity;
