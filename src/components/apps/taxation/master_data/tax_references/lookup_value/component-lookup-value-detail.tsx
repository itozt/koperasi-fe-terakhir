'use client';

import { useGetLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetLookupValue';

import LookupValueDetailComponent from '@/components/apps/taxation/master_data/tax_references/lookup_value/_components/detail-page-lookup-value';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ILookupValueDetail {
  id: string;
}

const ComponentLookupValueDetail = ({ id }: ILookupValueDetail) => {
  const { data: lookupValueDetail, isLoading } = useGetLookupValue(id);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : lookupValueDetail ? (
          <LookupValueDetailComponent data={lookupValueDetail} />
        ) : null}
      </div>
    </div>
  );
};

export default ComponentLookupValueDetail;
