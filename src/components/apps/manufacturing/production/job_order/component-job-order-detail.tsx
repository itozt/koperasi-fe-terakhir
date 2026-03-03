'use client';

import { useGetAllJobOrderDetailByJobOrderPkid } from '@/hooks/manufacturing/job_order/useGetAllJobOrderDetailByJobOrderPkid';

import JobOrderDetailComponent from '@/components/apps/manufacturing/production/job_order/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IRoutingDetail {
  pkid: number;
}

const ComponentJobOrderDetail = ({ pkid }: IRoutingDetail) => {
  const { data: jobOrderDetail, isLoading } =
    useGetAllJobOrderDetailByJobOrderPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <JobOrderDetailComponent data={jobOrderDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentJobOrderDetail;
