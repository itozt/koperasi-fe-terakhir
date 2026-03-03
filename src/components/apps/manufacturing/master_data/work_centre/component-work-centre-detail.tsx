'use client';

import { useGetWorkCenterByPkid } from '@/hooks/manufacturing/work_centre/useGetWorkCenterByPkid';

import WorkCentreDetailComponent from '@/components/apps/manufacturing/master_data/work_centre/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IWorkCentreDetail {
  pkid: number;
}

const ComponentWorkCentreDetail = ({ pkid }: IWorkCentreDetail) => {
  const { data: WorkCentreDetail, isLoading } = useGetWorkCenterByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <WorkCentreDetailComponent data={WorkCentreDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentWorkCentreDetail;
