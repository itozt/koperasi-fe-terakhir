'use client';

import { useGetTaxAccountCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/useGetTaxAccountCode';

import TaxAccountCodeDetailComponent from '@/components/apps/taxation/master_data/tax_rates_codes/tax_account_code/_components/detail-page-tax-account-code';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITaxAccountCodeDetailProps {
  code: string;
}

const ComponentTaxAccountCodeDetail = ({
  code,
}: ITaxAccountCodeDetailProps) => {
  const { data: detail, isLoading } = useGetTaxAccountCode(code, {
    includeRelation: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <TaxAccountCodeDetailComponent data={detail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentTaxAccountCodeDetail;
