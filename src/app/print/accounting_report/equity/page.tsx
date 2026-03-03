import { Metadata } from 'next';
import React from 'react';

import ComponentsEquity from '@/components/apps/accounting_report/equity/component-equity';

export const metadata: Metadata = {
  title: 'Equity',
};

const EquityPage = () => {
  return <ComponentsEquity />;
};

export default EquityPage;
