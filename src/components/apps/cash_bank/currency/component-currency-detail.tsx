'use client';

import { useGetCurrencyByPkid } from '@/hooks/cash_bank/currency/useGetCurrencyByPkid';

import CurrencyDetailComponent from '@/components/apps/cash_bank/currency/_components/detail-page';

interface ICurrencyDetail {
  pkid: number;
}

const ComponentCurrencyDetail = ({ pkid }: ICurrencyDetail) => {
  const { data: currencyDetail, isLoading } = useGetCurrencyByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : currencyDetail ? (
          <CurrencyDetailComponent data={currencyDetail} />
        ) : (
          'No data available'
        )}
      </div>
    </div>
  );
};

export default ComponentCurrencyDetail;
