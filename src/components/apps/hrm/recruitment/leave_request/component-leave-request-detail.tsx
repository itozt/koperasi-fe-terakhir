'use client';

import { useGetLeaveRequestByPkid } from '@/hooks/hrm/leave_request/useGetLeaveRequestByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import LeaveRequestDetail from './_components/detail-page';

interface ILeaveRequestDetail {
  pkid: number;
}
const ComponentLeaveRequestDetail = ({ pkid }: ILeaveRequestDetail) => {
  const { data: leaveRequestDetail, isLoading } =
    useGetLeaveRequestByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <LeaveRequestDetail data={leaveRequestDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentLeaveRequestDetail;
