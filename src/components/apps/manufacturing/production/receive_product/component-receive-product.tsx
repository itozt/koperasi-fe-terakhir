'use client';

import React from 'react';

import { useGenerateCSVReceiveProduct } from '@/hooks/manufacturing/receive_product/useGenerateCSVReceiveProduct';
import { useGetReceiveProductHieararchyByFilter } from '@/hooks/manufacturing/receive_product/useGetReceiveProductHieararchyByFilter';

import ReceiveProductTable from '@/components/apps/manufacturing/production/receive_product/_components/receive-product-table';

const ComponentsReceiveProduct = () => {
  const {
    data: listReceiveProduct,
    isLoading,
    refetch,
  } = useGetReceiveProductHieararchyByFilter('production_order');
  const { generateCSV } = useGenerateCSVReceiveProduct();
  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <ReceiveProductTable
          data={listReceiveProduct}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={generateCSV}
        />
      </div>
    </div>
  );
};

export default ComponentsReceiveProduct;
