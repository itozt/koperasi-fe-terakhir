'use client';

import { useGetTaxSetting } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/useGetTaxSetting';

import TaxSettingDetailComponent from '@/components/apps/taxation/master_data/taxpayer_profile/tax_setting/_components/detail-page-tax-setting';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITaxSettingDetailProps {
  id: string;
}

const ComponentTaxSettingDetail = ({ id }: ITaxSettingDetailProps) => {
  const { data: detail, isLoading } = useGetTaxSetting(id, {
    includeRelations: true,
    includeDeleted: true,
  });

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : detail ? (
          <TaxSettingDetailComponent data={detail} />
        ) : null}
      </div>
    </div>
  );
};
export default ComponentTaxSettingDetail;
