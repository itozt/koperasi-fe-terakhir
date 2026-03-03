'use client';

import { useGetTaxObjectCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/useGetTaxObjectCode';

import TaxObjectCodeDetailComponent from '@/components/apps/taxation/master_data/tax_rates_codes/tax_object_code/_components/detail-page-tax-object-code';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITaxObjectCodeDetailProps {
  id: string;
}

const ComponentTaxObjectCodeDetail = ({ id }: ITaxObjectCodeDetailProps) => {
  const { data: detail, isLoading } = useGetTaxObjectCode(id, {
    includeRelation: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <TaxObjectCodeDetailComponent data={detail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentTaxObjectCodeDetail;
