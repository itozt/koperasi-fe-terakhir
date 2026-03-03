'use client';

import { useGetPositionByPkid } from '@/hooks/hrm/position/useGetPositionByPkid';

import PositionDetail from '@/components/apps/hrm/information_management/position/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IPositionDetail {
  pkid: number;
}
const ComponentPositionDetail = ({ pkid }: IPositionDetail) => {
  const { data: positionDetail, isLoading } = useGetPositionByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <PositionDetail data={positionDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentPositionDetail;
