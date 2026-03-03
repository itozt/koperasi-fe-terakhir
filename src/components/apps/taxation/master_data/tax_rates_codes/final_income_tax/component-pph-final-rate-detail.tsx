'use client';

import { useGetTaxRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_rate/useGetTaxRate';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import PphFinalRateDetailComponent from './_components/detail-page-pph-final-rate';

interface ITaxRateDetailProps {
  id: string;
}

const ComponentPphFinalRatesDetail = ({ id }: ITaxRateDetailProps) => {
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
          <PphFinalRateDetailComponent data={detail} />
        ) : null}
      </div>
    </div>
  );
};
export default ComponentPphFinalRatesDetail;
