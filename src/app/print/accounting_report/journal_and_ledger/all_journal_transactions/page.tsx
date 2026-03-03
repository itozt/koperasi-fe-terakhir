import { Metadata } from 'next';
import React from 'react';

import AllJournalTransactions from '@/components/apps/accounting_report/all_journal_transactions/component-all-journal-transactions';

export const metadata: Metadata = {
  title: 'All Journal Transactions',
  description: 'View all journal transactions',
};

export default function AllJournalTransactionsPage() {
  return <AllJournalTransactions />;
}
