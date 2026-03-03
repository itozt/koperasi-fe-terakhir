'use client';

import { useGetItemByPkid } from '@/hooks/inventory/items/item/useGetItemByPkid';

import MerchandiseDetailComponent from '@/components/apps/inventory/items/merchandise/_components/detail-page';

interface IMerchandiseDetail {
  pkid: number;
}

const ComponentMerchandiseDetail = ({ pkid }: IMerchandiseDetail) => {
  // Reuse the data when availalble
  const { data: merchandiseDetail, isLoading } = useGetItemByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : (
          <MerchandiseDetailComponent data={merchandiseDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentMerchandiseDetail;
