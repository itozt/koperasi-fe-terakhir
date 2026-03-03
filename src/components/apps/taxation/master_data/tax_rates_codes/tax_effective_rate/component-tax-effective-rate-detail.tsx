'use client';

import { useGetTaxEffectiveRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_effective_rate/useGetTaxEffectiveRate';

import TaxEffectiveRateDetailComponent from '@/components/apps/taxation/master_data/tax_rates_codes/tax_effective_rate/_components/detail-page-tax-effective-rate';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITaxEffectiveRateDetailProps {
  id: string;
}

const ComponentTaxEffectiveRateDetail = ({
  id,
}: ITaxEffectiveRateDetailProps) => {
  const { data: detail, isLoading } = useGetTaxEffectiveRate(id, {
    includeRelations: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <TaxEffectiveRateDetailComponent data={detail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentTaxEffectiveRateDetail;
