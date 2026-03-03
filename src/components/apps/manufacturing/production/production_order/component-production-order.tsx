'use client';

import React from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { useGetAllProductionOrderOnlyHeader } from '@/hooks/manufacturing/production_order/useGetAllProductionOrderOnlyHeader';

import ModalProductionOrder from '@/components/apps/manufacturing/production/production_order/_components/modal-production-order';
import ProductionOrderTable from '@/components/apps/manufacturing/production/production_order/_components/production-order-table';

import { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

const ComponentsProductionOrder = () => {
  const dispatch = useDispatch();

  const modalForm = useSelector(
    (state: IRootState) => state.themeConfig.modalForm,
  );
  const modalEdit = useSelector(
    (state: IRootState) => state.themeConfig.modalEdit,
  );
  const {
    data: listProductionOrder,
    isLoading,
    refetch,
  } = useGetAllProductionOrderOnlyHeader();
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
        Add New Production Order
      </button>
      <ModalProductionOrder
        modal={modalForm}
        modalEdit={modalEdit}
        setModal={handleSetModal}
        setModalEdit={handleSetModalEdit}
        refetch={refetch}
      />
      <div className='relative flex h-full flex-col gap-5'>
        <ProductionOrderTable
          data={listProductionOrder}
          isLoading={isLoading}
          refetch={refetch}
        />
      </div>
    </div>
  );
};

export default ComponentsProductionOrder;
