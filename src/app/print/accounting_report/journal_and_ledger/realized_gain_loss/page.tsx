'use client';

import React from 'react';

import RealizedGainLoss from '@/components/apps/accounting_report/realized_gain_loss/component-realized-gain-loss';

export default function RealizedGainLossPage() {
  const handleDetailClick = (paymentNo: string) => {
    console.log('Navigate to payment detail:', paymentNo);
    // TODO: Implement navigation to payment detail page
    // router.push(`/accounting_report/payment_detail/${paymentNo}`);
  };

  return <RealizedGainLoss onDetailClick={handleDetailClick} />;
}
