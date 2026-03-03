'use client';

import { useGetTaxOfficeByCode } from '@/hooks/taxation/master_data/tax_references/tax_office/useGetTaxOfficeByCode';

import TaxOfficeDetailComponent from '@/components/apps/taxation/master_data/tax_references/tax_office/_components/detail-page-tax-office';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITaxOfficeDetail {
  code: string;
}

const ComponentTaxOfficeDetail = ({ code }: ITaxOfficeDetail) => {
  const { data: taxOfficeDetail, isLoading } = useGetTaxOfficeByCode(code);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : taxOfficeDetail ? (
          <TaxOfficeDetailComponent data={taxOfficeDetail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentTaxOfficeDetail;
