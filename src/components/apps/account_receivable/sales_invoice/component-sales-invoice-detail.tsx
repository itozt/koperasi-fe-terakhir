'use client';

import { useGetSalesInvoiceByPkid } from '@/hooks/account_receivable/sales_invoice/useGetSalesInvoiceByPkid';

import SalesInvoiceDetailComponent from '@/components/apps/account_receivable/sales_invoice/_components/detail-page';

interface ISalesInvoiceDetail {
  pkid: number;
}

const ComponentSalesInvoiceDetail = ({ pkid }: ISalesInvoiceDetail) => {
  const { data: salesInvoiceDetail, isLoading } =
    useGetSalesInvoiceByPkid(pkid);
  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : salesInvoiceDetail ? (
          <SalesInvoiceDetailComponent data={salesInvoiceDetail} />
        ) : (
          'No data available'
        )}
      </div>
    </div>
  );
};

export default ComponentSalesInvoiceDetail;
