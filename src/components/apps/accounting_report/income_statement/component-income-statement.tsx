'use client';

import { useDispatch, useSelector } from 'react-redux';

import ActionComponent from '@/components/apps/accounting_report/income_statement/_components/action-component';
import ModalInputIncomeStatement from '@/components/apps/accounting_report/income_statement/_components/model-input-income-statement';

import { IRootState } from '@/store';
import { setModalForm } from '@/store/themeConfigSlice';

const ComponentsIncomeStatement = () => {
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
      <ModalInputIncomeStatement
        modal={modalForm}
        setModal={handleSetModal}
        // refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <ActionComponent />
      </div>
    </div>
  );
};

export default ComponentsIncomeStatement;
