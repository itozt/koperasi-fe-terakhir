'use client';

import React, { useState } from 'react';
import { useDispatch } from 'react-redux';

import { useGetAllInventoryReceive } from '@/hooks/inventory/inventory_receive/useGetAllInventoryReceive';

import ModalProductionReceive from '@/components/apps/inventory/receive_items/production_receive/_components/modal-production-receive';
import ProductionReceiveTable from '@/components/apps/inventory/receive_items/production_receive/_components/production-receive-table';

import { setPkid } from '@/store/themeConfigSlice';

import { InventoryReceiveItemProperty } from '@/helpers/utils/inventory/inventory_receive_item';

const ComponentProductionReceive = () => {
  const dispatch = useDispatch();
  const [modal, setModal] = useState(false);
  const [modalEdit, setModalEdit] = useState(false);

  const {
    data: allInventoryReceiveData,
    refetch,
    isLoading,
  } = useGetAllInventoryReceive();

  const inventoryReceiveData = allInventoryReceiveData?.filter(
    (item: InventoryReceiveItemProperty) => item.type === 'production',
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
          Production Receive
        </h5>
        <button
          onClick={handleCreate}
          type='button'
          className='btn btn-primary'
        >
          New Production Receive
        </button>
      </div>

      <div className='panel'>
        <ProductionReceiveTable
          data={inventoryReceiveData}
          isLoading={isLoading}
          refetch={refetch}
          handleEdit={handleEdit}
        />
      </div>

      <ModalProductionReceive
        modal={modal}
        modalEdit={modalEdit}
        setModal={setModal}
        setModalEdit={setModalEdit}
        refetch={refetch}
      />
    </div>
  );
};

export default ComponentProductionReceive;
