import { Metadata } from 'next';
import React from 'react';

import ComponentPurchaseDownPaymentInvoiceDetail from '@/components/apps/account_payable/purchase_down_payment_invoice/component-purchase-down-payment-invoice-detail';

export const metadata: Metadata = {
  title: 'Purchase Down Payment Invoice',
};
const PurchaseDownPaymentInvoiceDetailPage = async (props: {
  params: Promise<{ pkid: string }>;
}) => {
  const params = await props.params;
  return (
    <ComponentPurchaseDownPaymentInvoiceDetail pkid={Number(params.pkid)} />
  );
};

export default PurchaseDownPaymentInvoiceDetailPage;
