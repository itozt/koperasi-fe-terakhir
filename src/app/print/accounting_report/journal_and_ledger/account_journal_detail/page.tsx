import { Metadata } from 'next';
import React from 'react';

import AccountJournalDetail from '@/components/apps/accounting_report/account_journal_detail/component-account-journal-detail';

export const metadata: Metadata = {
  title: 'Account Journal Detail',
  description: 'View account journal detail report',
};

export default function AccountJournalDetailPrintPage() {
  return <AccountJournalDetail />;
}
