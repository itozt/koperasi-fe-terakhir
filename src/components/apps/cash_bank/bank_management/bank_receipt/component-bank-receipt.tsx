'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVBankReceipt } from '@/hooks/cash_bank/bank_receipt/useGenerateCSVBankReceipt';
import { useGetAllBankReceipt } from '@/hooks/cash_bank/bank_receipt/useGetAllBankReceipt';

import BankReceiptTable from '@/components/apps/cash_bank/bank_management/bank_receipt/_components/bank-receipt-table';
import ModalCreateBankReceipt from '@/components/apps/cash_bank/bank_management/bank_receipt/_components/modal-create-bank-receipt-revamp';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentBankReceipt = () => {
  const { t } = getTranslation();

  const dispatch = useDispatch();
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );

  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );

  const {
    data: listBankReceipts,
    isLoading,
    refetch,
  } = useGetAllBankReceipt(page, pageSize, search);
  const { generateCSV } = useGenerateCSVBankReceipt();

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
        {t('create')} {t('bank_receipt')} {t('new')}
      </button>
      <ModalCreateBankReceipt
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <BankReceiptTable
          data={listBankReceipts?.data}
          meta={listBankReceipts?.meta}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={generateCSV}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          onSearch={setSearch}
        />
      </div>
    </div>
  );
};

export default ComponentBankReceipt;
