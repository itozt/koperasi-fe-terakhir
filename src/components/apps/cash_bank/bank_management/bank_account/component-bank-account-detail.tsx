'use client';

import { useGetBankAccountByPkid } from '@/hooks/cash_bank/bank_account/useGetBankAccountByPkid';

import BankAccountDetailComponent from '@/components/apps/cash_bank/bank_management/bank_account/_components/detail-page';

interface IBankAccountDetail {
  pkid: number;
}

const ComponentBankAccountDetail = ({ pkid }: IBankAccountDetail) => {
  const { data: bankAccountDetail, isLoading } = useGetBankAccountByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : bankAccountDetail ? (
          <BankAccountDetailComponent data={bankAccountDetail} />
        ) : (
          'No data available'
        )}
      </div>
    </div>
  );
};

export default ComponentBankAccountDetail;
