'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';

import { useGetAllInventoryTransfer } from '@/hooks/inventory/inventory_transfer/useGetAllInventoryTransfer';

import ModalPurchaseReturns from '@/components/apps/inventory/transfer_items/purchase_returns/_components/modal-purchase-returns';
import PurchaseReturnsTable from '@/components/apps/inventory/transfer_items/purchase_returns/_components/purchase-returns-table';

import { setPkid } from '@/store/themeConfigSlice';

import { InventoryTransferItemProperty } from '@/helpers/utils/inventory/inventory_transfer_item';

const ComponentPurchaseReturns = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const [modal, setModal] = useState(false);
  const [modalEdit, setModalEdit] = useState(false);

  const {
    data: allInventoryTransferData,
    refetch,
    isLoading,
  } = useGetAllInventoryTransfer();

  const inventoryTransferData = allInventoryTransferData?.filter(
    (item: InventoryTransferItemProperty) => item.type === 'purchase',
  );

  const handleCreate = () => {
    setModal(true);
  };

  const handleEdit = (pkid: number) => {
    dispatch(setPkid(pkid));
    setModalEdit(true);
  };

  return (
    <div className='space-y-2'>
      <div className='bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5'>
        <div className='flex items-center justify-between gap-3'>
          <h5 className='text-base font-semibold text-font-teks-tebal'>
            Purchase Returns
          </h5>
          <button
            onClick={handleCreate}
            type='button'
            className='btn btn-primary'
          >
            {t('add_data')}
          </button>
        </div>
        <PurchaseReturnsTable
          data={inventoryTransferData}
          isLoading={isLoading}
          refetch={refetch}
          handleEdit={handleEdit}
        />
      </div>

      <ModalPurchaseReturns
        modal={modal}
        modalEdit={modalEdit}
        setModal={setModal}
        setModalEdit={setModalEdit}
        refetch={refetch}
      />
    </div>
  );
};

export default ComponentPurchaseReturns;
