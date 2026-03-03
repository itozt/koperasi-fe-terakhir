'use client';

import { useGetBankDisbursementByPkid } from '@/hooks/cash_bank/bank_disbursement/useGetBankDisbursementByPkid';

import BankDisbursementDetailComponent from '@/components/apps/cash_bank/bank_management/bank_disbursement/_components/detail-page';

interface IBankDisbursementDetail {
  pkid: number;
}

const ComponentBankDisbursementDetail = ({ pkid }: IBankDisbursementDetail) => {
  const { data: bankDisbursementDetail, isLoading } =
    useGetBankDisbursementByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : bankDisbursementDetail ? (
          <BankDisbursementDetailComponent data={bankDisbursementDetail} />
        ) : (
          'No data available'
        )}
      </div>
    </div>
  );
};

export default ComponentBankDisbursementDetail;
