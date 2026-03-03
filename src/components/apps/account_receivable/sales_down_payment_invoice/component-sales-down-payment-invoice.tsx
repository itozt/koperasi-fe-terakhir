'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVSalesDownPaymentInvoice } from '@/hooks/account_receivable/sales_down_payment_invoice/useGenerateCSVSalesDownPaymentInvoice';
import { useGetAllSalesDownPaymentInvoice } from '@/hooks/account_receivable/sales_down_payment_invoice/useGetAllSalesDownPaymentInvoice';

import SalesDownPaymentInvoiceTable from '@/components/apps/account_receivable/sales_down_payment_invoice/_components/sales-down-payment-invoice-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import ModalCreateSalesDownPaymentInvoice from './_components/modal-create-sales-down-payment-invoice-revamp';

const ComponentsSalesDownPaymentInvoice = () => {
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
    data: listSalesDownPaymentInvoice,
    isLoading,
    refetch,
  } = useGetAllSalesDownPaymentInvoice(page, pageSize, search);
  const { generateCSV } = useGenerateCSVSalesDownPaymentInvoice();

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
        {t('create')} {t('sales_down_payment_invoice')} {t('new')}
      </button>

      <ModalCreateSalesDownPaymentInvoice
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <SalesDownPaymentInvoiceTable
          data={listSalesDownPaymentInvoice?.data}
          meta={listSalesDownPaymentInvoice?.meta}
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

export default ComponentsSalesDownPaymentInvoice;
