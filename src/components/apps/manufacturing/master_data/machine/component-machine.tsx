'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVMachine } from '@/hooks/manufacturing/machine/useGenerateCSVMachine';
import { useGetAllMachineOnlyHeader } from '@/hooks/manufacturing/machine/useGetAllMachineOnlyHeader';

import MachineTable from '@/components/apps/manufacturing/master_data/machine/_components/machine-table';
import ModalMachine from '@/components/apps/manufacturing/master_data/machine/_components/modal-machine';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentsMachine = () => {
  const { t } = getTranslation();

  const dispatch = useDispatch();

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const {
    data: listMachine,
    isLoading,
    refetch,
  } = useGetAllMachineOnlyHeader();
  const { generateCSV } = useGenerateCSVMachine();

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
        {t('add')} {t('machine')} {t('new')}
      </button>
      <ModalMachine
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <MachineTable
          data={listMachine}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={generateCSV}
        />
      </div>
    </div>
  );
};

export default ComponentsMachine;
