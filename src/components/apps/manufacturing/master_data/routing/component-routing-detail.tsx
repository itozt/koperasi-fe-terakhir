'use client';

import { useGetRoutingWithFilter } from '@/hooks/manufacturing/routing/useGetRoutingWithFilter';

import RoutingDetailComponent from '@/components/apps/manufacturing/master_data/routing/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IRoutingDetail {
  pkid: number;
}

const ComponentRoutingDetail = ({ pkid }: IRoutingDetail) => {
  const { data: routingDetail, isLoading } = useGetRoutingWithFilter(
    'item_pkid',
    pkid,
  );

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <RoutingDetailComponent data={routingDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentRoutingDetail;
