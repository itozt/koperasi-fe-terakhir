'use client';

import { useGetTaxAccountDepositTypeMapping } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/useGetTaxAccountDepositTypeMapping';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import DetailPageTaxAccountDepositTypeMapping from './_components/detail-page-tax-account-deposit-type-mapping';

interface IDetailProps {
  id: string;
}

const ComponentTaxAccountDepositTypeMappingDetail = ({ id }: IDetailProps) => {
  const { data: detail, isLoading } = useGetTaxAccountDepositTypeMapping(id, {
    includeRelations: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <DetailPageTaxAccountDepositTypeMapping data={detail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentTaxAccountDepositTypeMappingDetail;
