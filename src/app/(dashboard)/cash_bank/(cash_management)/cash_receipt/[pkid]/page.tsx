import { Metadata } from 'next';
import React from 'react';

import ComponentCashReceiptDetail from '@/components/apps/cash_bank/cash_management/cash_receipt/component-cash-receipt-detail';

export const metadata: Metadata = {
  title: 'Cash Receipt Detail',
};

const CashReceiptDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentCashReceiptDetail pkid={params.pkid} />;
};

export default CashReceiptDetailPage;
