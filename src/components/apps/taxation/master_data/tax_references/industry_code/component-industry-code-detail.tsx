'use client';

import type { IndustryCodeForm } from '@/hooks/taxation/master_data/tax_references/industry_code/types';
import { useGetIndustryCodeByCode } from '@/hooks/taxation/master_data/tax_references/industry_code/useGetIndustryCodeByCode';

import IndustryCodeDetailComponent from '@/components/apps/taxation/master_data/tax_references/industry_code/_components/detail-page-industry-code';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

const ComponentIndustryCodeDetail = ({
  code,
}: Omit<IndustryCodeForm, 'description'>) => {
  const { data: industryCodeDetail, isLoading } =
    useGetIndustryCodeByCode(code);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          industryCodeDetail && (
            <IndustryCodeDetailComponent data={industryCodeDetail} />
          )
        )}
      </div>
    </div>
  );
};

export default ComponentIndustryCodeDetail;
