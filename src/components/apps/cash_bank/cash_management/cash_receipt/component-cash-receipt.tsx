'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVCashReceipt } from '@/hooks/cash_bank/cash_receipt/useGenerateCSVCashReceipt';
import { useGetAllCashReceipt } from '@/hooks/cash_bank/cash_receipt/useGetAllCashReceipt';

import CashReceiptTable from '@/components/apps/cash_bank/cash_management/cash_receipt/_components/cash-receipt-table';
import ModalCreateCashReceipt from '@/components/apps/cash_bank/cash_management/cash_receipt/_components/modal-create-cash-receipt-revamp';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentCashReceipt = () => {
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
    data: listCashReceipts,
    isLoading,
    refetch,
  } = useGetAllCashReceipt(page, pageSize, search);
  const { generateCSV } = useGenerateCSVCashReceipt();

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
        {t('create')} {t('cash_receipt')} {t('new')}
      </button>
      <ModalCreateCashReceipt
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />

      <div className='relative flex h-full flex-col gap-5'>
        <CashReceiptTable
          data={listCashReceipts?.data}
          meta={listCashReceipts?.meta}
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

export default ComponentCashReceipt;
