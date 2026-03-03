'use client';

import React from 'react';

import { useGenerateCSVTransferMaterial } from '@/hooks/manufacturing/transfer_material/useGenerateCSVTransferMaterial';
import { useGetTransferMaterialHierarchyByFilter } from '@/hooks/manufacturing/transfer_material/useGetTransferMaterialHierarchyByFilter';

import TransferMaterialTable from '@/components/apps/manufacturing/production/transfer_material/_components/transfer-material-table';

const ComponentsTransferMaterial = () => {
  const {
    data: listUniqueTransferMaterial,
    isLoading,
    refetch,
  } = useGetTransferMaterialHierarchyByFilter('production_request');
  const { generateCSV } = useGenerateCSVTransferMaterial();

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <TransferMaterialTable
          data={listUniqueTransferMaterial}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={generateCSV}
        />
      </div>
    </div>
  );
};

export default ComponentsTransferMaterial;
