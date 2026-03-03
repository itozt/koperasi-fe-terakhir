'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVPurchaseDownPaymentInvoice } from '@/hooks/account_payable/purchase_down_payment_invoice/useGenerateCSVPurchaseDownPaymentInvoice';
import { useGetAllPurchaseDownPaymentInvoice } from '@/hooks/account_payable/purchase_down_payment_invoice/useGetAllPurchaseDownPaymentInvoice';

import ModalCreatePurchaseDownPaymentInvoice from '@/components/apps/account_payable/purchase_down_payment_invoice/_components/modal-create-purchase-down-payment-invoice-revamp';
// import ModalUpdatePurchaseDownPaymentInvoice from '@/components/apps/account_payable/purchase_down_payment_invoice/_components/modal-update-purchase-down-payment-invoice';
import PurchaseDownPaymentInvoiceTable from '@/components/apps/account_payable/purchase_down_payment_invoice/_components/purchase-down-payment-invoice-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import { getCanCreateAllByRouter } from '@/constant/access_helper';

const ComponentsPurchaseDownPaymentInvoice = () => {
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
    data: listPurchaseDownPaymentInvoice,
    isLoading,
    refetch,
  } = useGetAllPurchaseDownPaymentInvoice(page, pageSize, search);
  const { generateCSV } = useGenerateCSVPurchaseDownPaymentInvoice();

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
        disabled={!getCanCreateAllByRouter('Purchase Down Payment Invoice')}
      >
        {t('add')} {t('purchase_down_payment_invoice')} {t('new')}
      </button>
      <ModalCreatePurchaseDownPaymentInvoice
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col'>
        <PurchaseDownPaymentInvoiceTable
          data={listPurchaseDownPaymentInvoice?.data}
          meta={listPurchaseDownPaymentInvoice?.meta}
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

export default ComponentsPurchaseDownPaymentInvoice;
