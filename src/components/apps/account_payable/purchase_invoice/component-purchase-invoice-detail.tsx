'use client';

import { useGetPurchaseInvoiceByPkid } from '@/hooks/account_payable/purchase_invoice/useGetPurchaseInvoiceByPkid';

import PurchaseInvoiceDetailComponent from '@/components/apps/account_payable/purchase_invoice/_components/detail-page';

interface IPurchaseInvoiceDetail {
  pkid: number | string;
}

const ComponentPurchaseInvoiceDetail = ({ pkid }: IPurchaseInvoiceDetail) => {
  const { data: purchaseInvoiceDetail, isLoading } =
    useGetPurchaseInvoiceByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : purchaseInvoiceDetail ? (
          <PurchaseInvoiceDetailComponent data={purchaseInvoiceDetail} />
        ) : (
          'No data available'
        )}
      </div>
    </div>
  );
};

export default ComponentPurchaseInvoiceDetail;
