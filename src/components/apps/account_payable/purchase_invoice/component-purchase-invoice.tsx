'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useGenerateCSVPurchaseInvoice } from '@/hooks/account_payable/purchase_invoice/useGenerateCSVPurchaseInvoice';
import { useGetAllPurchaseInvoice } from '@/hooks/account_payable/purchase_invoice/useGetAllPurchaseInvoice';

import PurchaseInvoiceTable from '@/components/apps/account_payable/purchase_invoice/_components/purchase-invoice-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import {
  getCanDeleteAllByRouter,
  getCanUpdateAllByRouter,
} from '@/constant/access_helper';

import ModalPurchaseInvoce from './_components/modal-create-purchase-invoice-revamp';

const ComponentsPurchaseInvoice = () => {
  const { t } = getTranslation();

  const dispatch = useDispatch();
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [search, setSearch] = React.useState('');

  const canUpdate = getCanUpdateAllByRouter('Purchase Invoice');
  const canDelete = getCanDeleteAllByRouter('Purchase Invoice');

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );

  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );

  const {
    data: listPurchaseInvoice,
    isLoading,
    refetch,
  } = useGetAllPurchaseInvoice(page, pageSize, search);
  const { generateCSV } = useGenerateCSVPurchaseInvoice();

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
        {t('create')} {t('purchase_invoice')} {t('new')}
      </button>
      <ModalPurchaseInvoce
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />

      <div className='relative flex h-full flex-col gap-5'>
        <PurchaseInvoiceTable
          data={listPurchaseInvoice?.data}
          meta={listPurchaseInvoice?.meta}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={generateCSV}
          canUpdate={canUpdate}
          canDelete={canDelete}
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

export default ComponentsPurchaseInvoice;
