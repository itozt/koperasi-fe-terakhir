'use client';

import { useGetPerformanceByPkid } from '@/hooks/hrm/performance/useGetPerformanceByPkid';

import PerformanceDetail from '@/components/apps/hrm/recruitment/performance/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IPerformanceDetail {
  pkid: number;
}

const ComponentPerformanceDetail = ({ pkid }: IPerformanceDetail) => {
  const { data: performanceDetail, isLoading } = useGetPerformanceByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <PerformanceDetail data={performanceDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentPerformanceDetail;
