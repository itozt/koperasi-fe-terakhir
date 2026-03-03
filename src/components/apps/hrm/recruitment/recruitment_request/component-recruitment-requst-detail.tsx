'use client';

import { useGetRecruitmentRequestByPkid } from '@/hooks/hrm/recruitment_request/useGetRecruitmentRequestByPkid';

import RecruitmentRequestDetail from '@/components/apps/hrm/recruitment/recruitment_request/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IRecruitmentRequestDetail {
  pkid: number;
}
const ComponentRecruitmentRequestDetail = ({
  pkid,
}: IRecruitmentRequestDetail) => {
  const { data: recruitmentRequestDetail, isLoading } =
    useGetRecruitmentRequestByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <RecruitmentRequestDetail data={recruitmentRequestDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentRecruitmentRequestDetail;
