'use client';

import { useGetTaxPayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetTaxPayer';

import TaxPayerDetailComponent from '@/components/apps/taxation/master_data/taxpayer_profile/company/_components/detail-page-tax-payer';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITaxPayerDetail {
  id: string;
}

const ComponentTaxPayerDetail = ({ id }: ITaxPayerDetail) => {
  const { data: taxPayerDetail, isLoading } = useGetTaxPayer(id);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : taxPayerDetail ? (
          <TaxPayerDetailComponent data={taxPayerDetail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentTaxPayerDetail;
