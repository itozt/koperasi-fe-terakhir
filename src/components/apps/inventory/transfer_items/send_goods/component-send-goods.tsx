'use client';

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';

import { useGetAllInventoryTransfer } from '@/hooks/inventory/inventory_transfer/useGetAllInventoryTransfer';

import ModalSendGoods from '@/components/apps/inventory/transfer_items/send_goods/_components/modal-send-goods';
import SendGoodsTable from '@/components/apps/inventory/transfer_items/send_goods/_components/send-goods-table';

import { setPkid } from '@/store/themeConfigSlice';

import { InventoryTransferItemProperty } from '@/helpers/utils/inventory/inventory_transfer_item';

const ComponentSendGoods = () => {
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
            Send Goods
          </h5>
          <button
            onClick={handleCreate}
            type='button'
            className='btn btn-primary'
          >
            {t('add_data')}
          </button>
        </div>
        <SendGoodsTable
          data={inventoryTransferData}
          isLoading={isLoading}
          refetch={refetch}
          handleEdit={handleEdit}
        />
      </div>

      <ModalSendGoods
        modal={modal}
        modalEdit={modalEdit}
        setModal={setModal}
        setModalEdit={setModalEdit}
        refetch={refetch}
      />
    </div>
  );
};

export default ComponentSendGoods;
