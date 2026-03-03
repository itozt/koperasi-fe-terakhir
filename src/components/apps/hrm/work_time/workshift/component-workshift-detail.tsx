'use client';

import { useGetWorkShiftByPkid } from '@/hooks/hrm/workshift/useGetWorkShiftByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import WorkShiftDetail from './_components/detail-page';

interface IWorkShiftDetail {
  pkid: number;
}

const ComponentWorkShiftDetail = ({ pkid }: IWorkShiftDetail) => {
  const { data: workShiftDetail, isLoading } = useGetWorkShiftByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <WorkShiftDetail data={workShiftDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentWorkShiftDetail;
