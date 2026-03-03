import { Metadata } from 'next';
import React from 'react';

import GeneralLedgerDetail from '@/components/apps/accounting_report/general_ledger_detail/component-general-ledger-detail';

export const metadata: Metadata = {
  title: 'General Ledger Detail',
  description: 'View general ledger detail report',
};

export default function GeneralLedgerDetailPrintPage() {
  return <GeneralLedgerDetail />;
}
