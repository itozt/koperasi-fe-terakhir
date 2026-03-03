import { Metadata } from 'next';
import React from 'react';

import GeneralJournalUmum from '@/components/apps/accounting_report/general_journal_listing/component-general-journal-listing';

export const metadata: Metadata = {
  title: 'General Journal',
  description: 'View general journal report',
};

export default function GeneralJournalUmumPrintPage() {
  return <GeneralJournalUmum />;
}
