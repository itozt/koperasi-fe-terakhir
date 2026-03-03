'use client';

import { useGetTaxGroupStructure } from '@/hooks/taxation/master_data/tax_rates_code/tax_group_structure/useGetTaxGroupStructure';

import TaxGroupStructureDetailComponent from '@/components/apps/taxation/master_data/tax_rates_codes/tax_group_structure/_components/detail-page-tax-group-structure';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITaxGroupStructureDetailProps {
  id: string;
}

const ComponentTaxGroupStructureDetail = ({
  id,
}: ITaxGroupStructureDetailProps) => {
  const { data: detail, isLoading } = useGetTaxGroupStructure(id, {
    includeRelations: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <TaxGroupStructureDetailComponent data={detail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentTaxGroupStructureDetail;
