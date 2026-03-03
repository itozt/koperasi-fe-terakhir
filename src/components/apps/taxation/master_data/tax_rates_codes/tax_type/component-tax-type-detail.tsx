'use client';

import { useGetTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetTaxType';

import TaxTypeDetailComponent from '@/components/apps/taxation/master_data/tax_rates_codes/tax_type/_components/detail-page-tax-type';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITaxTypeDetail {
  id: string;
}

const ComponentTaxTypeDetail = ({ id }: ITaxTypeDetail) => {
  const { data: taxTypeDetail, isLoading } = useGetTaxType(id);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : taxTypeDetail ? (
          <TaxTypeDetailComponent data={taxTypeDetail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentTaxTypeDetail;
