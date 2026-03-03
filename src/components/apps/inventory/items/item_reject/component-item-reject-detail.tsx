'use client';

import { useGetItemByPkid } from '@/hooks/inventory/items/item/useGetItemByPkid';

import ItemRejectDetailComponent from '@/components/apps/inventory/items/item_reject/_components/detail-page';

interface IItemRejectDetail {
  pkid: number;
}

const ComponentItemRejectDetail = ({ pkid }: IItemRejectDetail) => {
  // Reuse the data when availalble
  const { data: endProductDetail, isLoading } = useGetItemByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : (
          <ItemRejectDetailComponent data={endProductDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentItemRejectDetail;
