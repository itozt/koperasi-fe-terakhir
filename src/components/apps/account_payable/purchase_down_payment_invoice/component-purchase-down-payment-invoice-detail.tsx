'use client';

import { useGetPurchaseDownPaymentInvoiceByPkid } from '@/hooks/account_payable/purchase_down_payment_invoice/useGetPurchaseDownPaymentInvoiceByPkid';

import PurchaseDownPaymentInvoiceDetailComponent from '@/components/apps/account_payable/purchase_down_payment_invoice/_components/detail-page';

interface IPurchaseDownPaymentInvoiceDetail {
  pkid: number;
}

const ComponentPurchaseDownPaymentInvoiceDetail = ({
  pkid,
}: IPurchaseDownPaymentInvoiceDetail) => {
  const { data: purchaseDownPaymentInvoiceDetail, isLoading } =
    useGetPurchaseDownPaymentInvoiceByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex flex-col gap-5'>
        {isLoading ? (
          'Loading...'
        ) : (
          <PurchaseDownPaymentInvoiceDetailComponent
            data={purchaseDownPaymentInvoiceDetail}
          />
        )}
      </div>
    </div>
  );
};

export default ComponentPurchaseDownPaymentInvoiceDetail;
