'use client';

import React, { useState } from 'react';
import { useDispatch } from 'react-redux';

import { useGetAllInventoryReceive } from '@/hooks/inventory/inventory_receive/useGetAllInventoryReceive';

import GoodsReceiveTable from '@/components/apps/inventory/receive_items/goods_receive/_components/goods-receive-table';
import ModalGoodsReceive from '@/components/apps/inventory/receive_items/goods_receive/_components/modal-goods-receive';

import { setPkid } from '@/store/themeConfigSlice';

import { InventoryReceiveItemProperty } from '@/helpers/utils/inventory/inventory_receive_item';

const ComponentGoodsReceive = () => {
  const dispatch = useDispatch();
  const [modal, setModal] = useState(false);
  const [modalEdit, setModalEdit] = useState(false);

  const {
    data: allInventoryReceiveData,
    refetch,
    isLoading,
  } = useGetAllInventoryReceive();

  const inventoryReceiveData = allInventoryReceiveData?.filter(
    (item: InventoryReceiveItemProperty) => item.type === 'purchase',
  );

  const handleCreate = () => {
    setModal(true);
  };

  const handleEdit = (pkid: number) => {
    dispatch(setPkid(pkid));
    setModalEdit(true);
  };

  return (
    <div className='space-y-5'>
      <div className='panel flex items-center justify-between'>
        <h5 className='text-lg font-semibold dark:text-white-light'>
          Goods Receive
        </h5>
        <button
          onClick={handleCreate}
          type='button'
          className='btn btn-primary'
        >
          New Goods Receive
        </button>
      </div>

      <div className='panel'>
        <GoodsReceiveTable
          data={inventoryReceiveData}
          isLoading={isLoading}
          refetch={refetch}
          handleEdit={handleEdit}
        />
      </div>

      <ModalGoodsReceive
        modal={modal}
        modalEdit={modalEdit}
        setModal={setModal}
        setModalEdit={setModalEdit}
        refetch={refetch}
      />
    </div>
  );
};

export default ComponentGoodsReceive;
