import { Metadata } from 'next';
import React from 'react';

import GeneralLedgerSummary from '@/components/apps/accounting_report/general_ledger_summary/component-general-ledger-summary';

export const metadata: Metadata = {
  title: 'General Ledger Summary',
  description: 'View general ledger summary report',
};

export default function GeneralLedgerSummaryPrintPage() {
  return <GeneralLedgerSummary />;
}
