'use client';

import { useGetInsuranceByPkid } from '@/hooks/hrm/insurance/useGetInsuranceByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import InsuranceDetail from './_components/detail-page';

interface IInsuranceDetail {
  pkid: number;
}

const ComponentInsuranceDetail = ({ pkid }: IInsuranceDetail) => {
  const { data: insuranceDetail, isLoading } = useGetInsuranceByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <InsuranceDetail data={insuranceDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentInsuranceDetail;
