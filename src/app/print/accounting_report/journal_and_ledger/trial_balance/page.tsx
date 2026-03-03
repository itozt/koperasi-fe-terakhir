import { Metadata } from 'next';
import React from 'react';

import TrialBalanceDetail from '@/components/apps/accounting_report/trial_balance/component-trial-balance';

export const metadata: Metadata = {
  title: 'Trial Balance',
  description: 'View trial balance report',
};

export default function TrialBalanceDetailPrintPage() {
  return <TrialBalanceDetail />;
}
