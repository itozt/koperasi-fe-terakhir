'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGenerateCSVCurrency } from '@/hooks/cash_bank/currency/useGenerateCSVCurrency';
import { useGetAllCurrency } from '@/hooks/cash_bank/currency/useGetAllCurrency';

import CurrencyTable from '@/components/apps/cash_bank/currency/_components/currency-table';
import ModalCreateCurrency from '@/components/apps/cash_bank/currency/_components/modal-create-currency';
import ModalUpdateCurrency from '@/components/apps/cash_bank/currency/_components/modal-update-currency';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentsCurrency = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );

  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );

  const { data: listCurrency, isLoading, refetch } = useGetAllCurrency();
  const { generateCSV } = useGenerateCSVCurrency();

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
        Create
      </button>
      <ModalCreateCurrency
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      />
      <ModalUpdateCurrency
        modal={modalEdit}
        setModal={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <CurrencyTable
          data={listCurrency}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={generateCSV}
        />
      </div>
    </div>
  );
};

export default ComponentsCurrency;
