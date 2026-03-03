'use client';

import { useGetBankReceiptByPkid } from '@/hooks/cash_bank/bank_receipt/useGetBankReceiptByPkid';

import BankReceiptDetailComponent from '@/components/apps/cash_bank/bank_management/bank_receipt/_components/detail-page';

interface IBankReceiptDetail {
  pkid: number;
}

const ComponentBankReceiptDetail = ({ pkid }: IBankReceiptDetail) => {
  const { data: bankReceiptDetail, isLoading } = useGetBankReceiptByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : bankReceiptDetail ? (
          <BankReceiptDetailComponent data={bankReceiptDetail} />
        ) : (
          'No data available'
        )}
      </div>
    </div>
  );
};

export default ComponentBankReceiptDetail;
