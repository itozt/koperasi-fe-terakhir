'use client';

import { useGetItemByPkid } from '@/hooks/inventory/items/item/useGetItemByPkid';

import SparepartsDetailComponent from '@/components/apps/inventory/items/spare_parts/_components/detail-page';

interface ISparepartsDetail {
  pkid: number;
}

const ComponentSparepartsDetail = ({ pkid }: ISparepartsDetail) => {
  // Reuse the data when availalble
  const { data: SparepartsDetail, isLoading } = useGetItemByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : (
          <SparepartsDetailComponent data={SparepartsDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentSparepartsDetail;
