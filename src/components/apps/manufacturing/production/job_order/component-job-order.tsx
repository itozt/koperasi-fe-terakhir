'use client';

import React from 'react';

import { useGetAllJobOrder } from '@/hooks/manufacturing/job_order/useGetAllJobOrder';

import JobOrderTable from '@/components/apps/manufacturing/production/job_order/_components/job-order-table';

const ComponentsJobOrder = () => {
  const { data: listJobOrder, isLoading, refetch } = useGetAllJobOrder();

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <JobOrderTable
          data={listJobOrder}
          isLoading={isLoading}
          refetch={refetch}
        />
      </div>
    </div>
  );
};

export default ComponentsJobOrder;
