'use client';

import { useGetCharityByPkid } from '@/hooks/hrm/charity/useGetCharityByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import CharityDetail from './_components/detail-page';

interface ICharityDetail {
  pkid: number;
}

const ComponentCharityDetail = ({ pkid }: ICharityDetail) => {
  const { data: charityDetail, isLoading } = useGetCharityByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <CharityDetail data={charityDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentCharityDetail;
