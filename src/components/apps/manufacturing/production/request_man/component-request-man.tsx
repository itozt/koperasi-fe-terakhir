'use client';

import React from 'react';

import { useGetAllRequestMan } from '@/hooks/manufacturing/request_man/useGetAllRequestMan';

import RequestManTable from '@/components/apps/manufacturing/production/request_man/_components/request-man-table';

const ComponentsRequestMan = () => {
  const { data: listRequestMan, isLoading, refetch } = useGetAllRequestMan();

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <RequestManTable
          data={listRequestMan}
          isLoading={isLoading}
          refetch={refetch}
        />
      </div>
    </div>
  );
};

export default ComponentsRequestMan;
