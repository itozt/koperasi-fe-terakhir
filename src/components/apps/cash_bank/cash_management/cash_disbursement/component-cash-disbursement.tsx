'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVCashDisbursement } from '@/hooks/cash_bank/cash_disbursement/useGenerateCSVCashDisbursement';
import { useGetAllCashDisbursement } from '@/hooks/cash_bank/cash_disbursement/useGetAllCashDisbursement';

import CashDisbursementTable from '@/components/apps/cash_bank/cash_management/cash_disbursement/_components/cash-disbursement-table';
import ModalCreateCashDisbursement from '@/components/apps/cash_bank/cash_management/cash_disbursement/_components/modal-create-cash-disbursement-revamp';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentCashDisbursement = () => {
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
    data: listCashDisbursements,
    isLoading,
    refetch,
  } = useGetAllCashDisbursement(page, pageSize, search);
  const { generateCSV } = useGenerateCSVCashDisbursement();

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
        {t('create')} {t('cash_disbursement')} {t('new')}
      </button>
      <ModalCreateCashDisbursement
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />

      <div className='relative flex h-full flex-col gap-5'>
        <CashDisbursementTable
          data={listCashDisbursements?.data}
          meta={listCashDisbursements?.meta}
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

export default ComponentCashDisbursement;
