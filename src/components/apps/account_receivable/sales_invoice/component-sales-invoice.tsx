'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVSalesInvoice } from '@/hooks/account_receivable/sales_invoice/useGenerateCSVSalesInvoice';
import { useGetAllSalesInvoice } from '@/hooks/account_receivable/sales_invoice/useGetAllSalesInvoice';

import SalesInvoiceTable from '@/components/apps/account_receivable/sales_invoice/_components/sales-invoice-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import ModalSalesInvoce from './_components/modal-create-sales-invoice-revamp';

const ComponentsSalesInvoice = () => {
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
    data: listSalesInvoice,
    isLoading,
    refetch,
  } = useGetAllSalesInvoice(page, pageSize, search);
  const { generateCSV } = useGenerateCSVSalesInvoice();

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
        {t('create')} {t('sales_invoice')} {t('new')}
      </button>

      <ModalSalesInvoce
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />

      <div className='relative flex h-full flex-col gap-5'>
        <SalesInvoiceTable
          data={listSalesInvoice?.data}
          meta={listSalesInvoice?.meta}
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

export default ComponentsSalesInvoice;
