'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVBankDisbursement } from '@/hooks/cash_bank/bank_disbursement/useGenerateCSVBankDisbursement';
import { useGetAllBankDisbursement } from '@/hooks/cash_bank/bank_disbursement/useGetAllBankDisbursement';

import BankDisbursementTable from '@/components/apps/cash_bank/bank_management/bank_disbursement/_components/bank-disbursement-table';
import ModalCreateBankDisbursement from '@/components/apps/cash_bank/bank_management/bank_disbursement/_components/modal-create-bank-disbursement-revamp';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentBankDisbursement = () => {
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
    data: listBankDisbursements,
    isLoading,
    refetch,
  } = useGetAllBankDisbursement(page, pageSize, search);

  const { generateCSV } = useGenerateCSVBankDisbursement();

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
        {t('create')} {t('bank_disbursement')} {t('new')}
      </button>
      <ModalCreateBankDisbursement
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      {/* <ModalCreateBankDisbursement
        modal={modalForm}
        setModal={handleSetModal}
        refetch={refetch}
      /> */}
      <div className='relative flex h-full flex-col gap-5'>
        <BankDisbursementTable
          data={listBankDisbursements?.data}
          meta={listBankDisbursements?.meta}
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

export default ComponentBankDisbursement;
