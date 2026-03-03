'use client';

import { useGetTransferRequestByPkid } from '@/hooks/hrm/transfer_request/useGetTransferRequestByPkid';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import TransferRequestDetail from './_components/detail-page';

interface ITransferRequestDetail {
  pkid: number;
}
const ComponentTransferRequestDetail = ({ pkid }: ITransferRequestDetail) => {
  const { data: transferRequestDetail, isLoading } =
    useGetTransferRequestByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <TransferRequestDetail data={transferRequestDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentTransferRequestDetail;
