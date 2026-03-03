'use client';

import { useGetSignatoryDetail } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/useGetSignatory';

import SignatoryDetailPage from '@/components/apps/taxation/master_data/taxpayer_profile/signatory/_components/detail-page-signatory';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ISignatoryDetailProps {
  id: string;
}

const ComponentSignatoryDetail = ({ id }: ISignatoryDetailProps) => {
  const { data, isLoading } = useGetSignatoryDetail(id, {
    includeRelation: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          data && <SignatoryDetailPage data={data} />
        )}
      </div>
    </div>
  );
};

export default ComponentSignatoryDetail;
