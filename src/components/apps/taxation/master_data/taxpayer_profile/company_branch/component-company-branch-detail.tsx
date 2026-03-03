'use client';

import { useGetTaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/useGetTaxPayerBranch';

import ComponentTaxpayerBranchDetail from '@/components/apps/taxation/master_data/taxpayer_profile/company_branch/_components/detail-page-tax-payer-branch';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITaxPayerDetail {
  id: string;
}

const ComponentTaxPayerDetail = ({ id }: ITaxPayerDetail) => {
  const { data: detail, isLoading } = useGetTaxpayerBranch(id, {
    includeRelations: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <ComponentTaxpayerBranchDetail data={detail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentTaxPayerDetail;
