'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVOperation } from '@/hooks/manufacturing/operation/useGenerateCSVOperation';
import { useGetAllOperationOnlyHeader } from '@/hooks/manufacturing/operation/useGetAllOperationOnlyHeader';

import ModalOperation from '@/components/apps/manufacturing/master_data/operation/_components/modal-operation';
import OperationTable from '@/components/apps/manufacturing/master_data/operation/_components/operation-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentsOperation = () => {
  const { t } = getTranslation();

  const dispatch = useDispatch();

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const {
    data: listOperation,
    isLoading,
    refetch,
  } = useGetAllOperationOnlyHeader();
  const { generateCSV } = useGenerateCSVOperation();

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
        {t('add')} {t('operation')} {t('new')}
      </button>
      <ModalOperation
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <OperationTable
          data={listOperation}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={generateCSV}
        />
      </div>
    </div>
  );
};

export default ComponentsOperation;
