'use client';

import { useGetCashAccountByPkid } from '@/hooks/cash_bank/cash_account/useGetCashAccountByPkid';

import CashAccountDetailComponent from '@/components/apps/cash_bank/cash_management/cash_account/_components/detail-page';

interface ICashAccountDetail {
  pkid: number;
}

const ComponentCashAccountDetail = ({ pkid }: ICashAccountDetail) => {
  const { data: cashAccountDetail, isLoading } = useGetCashAccountByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : cashAccountDetail ? (
          <CashAccountDetailComponent data={cashAccountDetail} />
        ) : (
          'No data available'
        )}
      </div>
    </div>
  );
};

export default ComponentCashAccountDetail;
