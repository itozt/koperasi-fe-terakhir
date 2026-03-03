'use client';

import React from 'react';

import { useGetItemByPkid } from '@/hooks/inventory/items/item/useGetItemByPkid';

import IntermediateGoodsDetailComponent from '@/components/apps/inventory/items/intermediate_goods/_components/detail-page';
import { Skeleton } from '@/components/ui/skeleton';

interface IIntermediateGoodsDetail {
  pkid: number;
}

const ComponentIntermediateGoodsDetail = ({
  pkid,
}: IIntermediateGoodsDetail) => {
  // Reuse the data when available
  const { data: intermediateGoodsDetail, isLoading } = useGetItemByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          <div className='flex flex-col gap-5'>
            <Skeleton className='h-[200px] w-full rounded-xl' />
            <Skeleton className='h-[400px] w-full rounded-xl' />
          </div>
        ) : (
          <IntermediateGoodsDetailComponent data={intermediateGoodsDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentIntermediateGoodsDetail;
