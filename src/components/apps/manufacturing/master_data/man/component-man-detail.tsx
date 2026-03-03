'use client';

import { useGetManByPkid } from '@/hooks/manufacturing/man/useGetManByPkid';

import ManSkillDetailComponent from '@/components/apps/manufacturing/master_data/man/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IManSkillDetail {
  pkid: number;
}

const ComponentManSkillDetail = ({ pkid }: IManSkillDetail) => {
  const { data: machineDetail, isLoading } = useGetManByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <ManSkillDetailComponent data={machineDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentManSkillDetail;
