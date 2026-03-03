'use client';

import { useGetDepositTypeCode } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/useGetDepositTypeCode';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import DepositTypeCodeDetailComponent from './_components/detail-page-deposit-type-code';

interface IDepositTypeCodeDetailProps {
  id: string;
}

const ComponentDepositTypeCodeDetail = ({
  id,
}: IDepositTypeCodeDetailProps) => {
  const { data: detail, isLoading } = useGetDepositTypeCode(id, {
    includeRelation: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <DepositTypeCodeDetailComponent data={detail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentDepositTypeCodeDetail;
