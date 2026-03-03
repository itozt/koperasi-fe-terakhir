'use client';

import { useGetTaxRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_rate/useGetTaxRate';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import TaxRateDetailComponent from './_components/detail-page-tax-rate';

interface ITaxRateDetailProps {
  id: string;
}

const ComponentTaxRateDetail = ({ id }: ITaxRateDetailProps) => {
  const { data: detail, isLoading } = useGetTaxRate(id, {
    includeRelation: 'taxType,taxObjectCode',
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <TaxRateDetailComponent data={detail} />
        ) : null}
      </div>
    </div>
  );
};
export default ComponentTaxRateDetail;
