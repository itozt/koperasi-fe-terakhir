import { Metadata } from 'next';
import React from 'react';

import ComponentPeriodEnd from '@/components/apps/general_ledger/end_of_month/component-period-end';

export const metadata: Metadata = {
  title: 'End of Month | ERP',
};

const EndOfMonthPage = () => {
  return <ComponentPeriodEnd />;
};

export default EndOfMonthPage;
