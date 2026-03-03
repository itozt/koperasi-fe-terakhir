'use client';

import { useGetCashDisbursementByPkid } from '@/hooks/cash_bank/cash_disbursement/useGetCashDisbursementByPkid';

import CashDisbursementDetailComponent from '@/components/apps/cash_bank/cash_management/cash_disbursement/_components/detail-page';

interface ICashDisbursementDetail {
  pkid: number;
}

const ComponentCashDisbursementDetail = ({ pkid }: ICashDisbursementDetail) => {
  const { data: cashDisbursementDetail, isLoading } =
    useGetCashDisbursementByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : cashDisbursementDetail ? (
          <CashDisbursementDetailComponent data={cashDisbursementDetail} />
        ) : (
          'No data available'
        )}
      </div>
    </div>
  );
};

export default ComponentCashDisbursementDetail;
