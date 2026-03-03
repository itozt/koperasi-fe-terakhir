'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVCashAccount } from '@/hooks/cash_bank/cash_account/useGenerateCSVCashAccount';
import { useGetAllCashAccount } from '@/hooks/cash_bank/cash_account/useGetAllCashAccount';

import CashAccountTable from '@/components/apps/cash_bank/cash_management/cash_account/_components/cash-account-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import ModalCreateCashAccount from './_components/modal-create-cash-account-revamp';

const ComponentCashAccount = () => {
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
    data: listCashAccounts,
    isLoading,
    refetch,
  } = useGetAllCashAccount(page, pageSize, search);
  const { generateCSV } = useGenerateCSVCashAccount();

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
        {t('create')} {t('cash_account')} {t('new')}
      </button>
      <ModalCreateCashAccount
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <CashAccountTable
          data={listCashAccounts?.data}
          meta={listCashAccounts?.meta}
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

export default ComponentCashAccount;
