'use client';

import { useGetTaxPeriod } from '@/hooks/taxation/master_data/tax_rates_code/tax_period/useGetTaxPeriod';

import TaxPeriodDetailComponent from '@/components/apps/taxation/master_data/tax_rates_codes/tax_period/_components/detail-page-tax-period';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITaxPeriodDetailProps {
  id: string;
}

const ComponentTaxPeriodDetail = ({ id }: ITaxPeriodDetailProps) => {
  const { data: detail, isLoading } = useGetTaxPeriod(id, {
    includeRelations: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <TaxPeriodDetailComponent data={detail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentTaxPeriodDetail;
