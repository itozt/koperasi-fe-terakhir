'use client';

import { useGetTaxAccount } from '@/hooks/taxation/master_data/tax_rates_code/tax_account/useGetTaxAccount';

import TaxAccountDetailComponent from '@/components/apps/taxation/master_data/tax_rates_codes/tax_account/_components/detail-page-tax-account';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITaxAccountDetailProps {
  id: string;
}

const ComponentTaxAccountDetail = ({ id }: ITaxAccountDetailProps) => {
  const { data: detail, isLoading } = useGetTaxAccount(id, {
    includeRelation: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <TaxAccountDetailComponent data={detail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentTaxAccountDetail;
