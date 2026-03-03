'use client';

import { useGetSalesDownPaymentInvoiceByPkid } from '@/hooks/account_receivable/sales_down_payment_invoice/useGetSalesDownPaymentInvoiceByPkid';

import SalesDownPaymentInvoiceDetailComponent from '@/components/apps/account_receivable/sales_down_payment_invoice/_components/detail-page';

interface ISalesDownPaymentInvoiceDetail {
  pkid: number;
}

const ComponentSalesDownPaymentInvoiceDetail = ({
  pkid,
}: ISalesDownPaymentInvoiceDetail) => {
  const { data: salesDownPaymentInvoiceDetail, isLoading } =
    useGetSalesDownPaymentInvoiceByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : (
          <SalesDownPaymentInvoiceDetailComponent
            data={salesDownPaymentInvoiceDetail}
          />
        )}
      </div>
    </div>
  );
};

export default ComponentSalesDownPaymentInvoiceDetail;
