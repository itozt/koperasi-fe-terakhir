'use client';

import React from 'react';

import { useGenerateCSVIssueMaterial } from '@/hooks/manufacturing/issue_material/useGenerateCSVIssueMaterial';
import { useGetIssueMaterialHieararchyByFilter } from '@/hooks/manufacturing/issue_material/useGetIssueMaterialHieararchyByFilter';

import IssueMaterialTable from '@/components/apps/manufacturing/production/issue_material/_components/issue-material-table';
// import { useGetUniqueIssueMaterialByProductionOrderPkid } from '@/hooks/manufacturing/issue_material/useGetUniqueIssueMaterialByProductionOrderPkid';

const ComponentsIssueMaterial = () => {
  const {
    data: listUniqueIssueMaterial,
    isLoading,
    refetch,
  } = useGetIssueMaterialHieararchyByFilter('production_request');
  const { generateCSV } = useGenerateCSVIssueMaterial();

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <IssueMaterialTable
          data={listUniqueIssueMaterial}
          isLoading={isLoading}
          refetch={refetch}
          exportCSV={generateCSV}
        />
      </div>
    </div>
  );
};

export default ComponentsIssueMaterial;
