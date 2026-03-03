'use client';

import { useGetCashReceiptByPkid } from '@/hooks/cash_bank/cash_receipt/useGetCashReceiptByPkid';

import CashReceiptDetailComponent from '@/components/apps/cash_bank/cash_management/cash_receipt/_components/detail-page';

interface ICashReceiptDetail {
  pkid: number;
}

const ComponentCashReceiptDetail = ({ pkid }: ICashReceiptDetail) => {
  const { data: cashReceiptDetail, isLoading } = useGetCashReceiptByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : cashReceiptDetail ? (
          <CashReceiptDetailComponent data={cashReceiptDetail} />
        ) : (
          'No data available'
        )}
      </div>
    </div>
  );
};

export default ComponentCashReceiptDetail;
