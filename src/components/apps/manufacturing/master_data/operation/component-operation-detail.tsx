'use client';

import { useGetOperationByPkid } from '@/hooks/manufacturing/operation/useGetOperationByPkid';

import OperationDetailComponent from '@/components/apps/manufacturing/master_data/operation/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IOperationDetail {
  pkid: number;
}

const ComponentOperationDetail = ({ pkid }: IOperationDetail) => {
  const { data: operationDetail, isLoading } = useGetOperationByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <OperationDetailComponent data={operationDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentOperationDetail;
