'use client';

import { useGetPersonalTaxAllowance } from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/useGetPersonalTaxAllowance';

import PersonalTaxAllowanceDetailComponent from '@/components/apps/taxation/master_data/tax_rates_codes/personal_tax_allowance/_components/detail-page-personal-tax-allowance';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IPTKPDetailProps {
  id: string;
}

const ComponentPersonalTaxAllowanceDetail = ({ id }: IPTKPDetailProps) => {
  const { data: detail, isLoading } = useGetPersonalTaxAllowance(id, {
    includeRelation: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <PersonalTaxAllowanceDetailComponent data={detail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentPersonalTaxAllowanceDetail;
