'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVBankAccount } from '@/hooks/cash_bank/bank_account/useGenerateCSVBankAccount';
import { useGetAllBankAccount } from '@/hooks/cash_bank/bank_account/useGetAllBankAccount';

import BankAccountTable from '@/components/apps/cash_bank/bank_management/bank_account/_components/bank-account-table';
import ModalCreateBankAccount from '@/components/apps/cash_bank/bank_management/bank_account/_components/modal-create-bank-account-revamp';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentBankAccount = () => {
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
    data: listBankAccounts,
    isLoading,
    refetch,
  } = useGetAllBankAccount(page, pageSize, search);
  const { generateCSV } = useGenerateCSVBankAccount();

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
        {t('create')} {t('bank_account')} {t('new')}
      </button>
      <ModalCreateBankAccount
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <BankAccountTable
          data={listBankAccounts?.data}
          meta={listBankAccounts?.meta}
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

export default ComponentBankAccount;
