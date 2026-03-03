'use client';

import { useGetItemByPkid } from '@/hooks/inventory/items/item/useGetItemByPkid';

import OperationalSuppliesDetailComponent from '@/components/apps/inventory/items/operational_supplies/_components/detail-page';

interface IOperationalSuppliesDetail {
  pkid: number;
}

const ComponentOperationalSuppliesDetail = ({
  pkid,
}: IOperationalSuppliesDetail) => {
  // Reuse the data when availalble
  const { data: operationalSuppliesDetail, isLoading } = useGetItemByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : (
          <OperationalSuppliesDetailComponent
            data={operationalSuppliesDetail}
          />
        )}
      </div>
    </div>
  );
};

export default ComponentOperationalSuppliesDetail;
