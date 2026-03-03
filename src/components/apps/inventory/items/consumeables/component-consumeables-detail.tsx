'use client';

import { useGetItemByPkid } from '@/hooks/inventory/items/item/useGetItemByPkid';

import ConsumeablesDetailComponent from '@/components/apps/inventory/items/consumeables/_components/detail-page';

interface IConsumeablesDetail {
  pkid: number;
}

const ComponentConsumeablesDetail = ({ pkid }: IConsumeablesDetail) => {
  // Reuse the data when availalble
  const { data: consumeablesDetail, isLoading } = useGetItemByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : (
          <ConsumeablesDetailComponent data={consumeablesDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentConsumeablesDetail;
