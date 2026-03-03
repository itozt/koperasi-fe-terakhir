'use client';

import dynamic from 'next/dynamic';
import React from 'react';

const ComponentsCashFlow = dynamic(
  () => import('@/components/apps/accounting_report/cash_flow/component-cash-flow'),
  { ssr: false },
);

const CashFlowPage = () => {
  return <ComponentsCashFlow />;
};

export default CashFlowPage;
