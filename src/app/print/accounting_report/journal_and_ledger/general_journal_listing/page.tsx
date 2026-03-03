'use client';
import React from 'react';

import GeneralJournalUmum from '@/components/apps/accounting_report/general_journal_listing/component-general-journal-listing';

export default function GeneralJournalUmumPage() {
  const handleDetailClick = (_journalNo: string) => {
    // console.log('Navigate to journal:', journalNo);
    // TODO: Implement navigation to journal detail page
  };

  return <GeneralJournalUmum onDetailClick={handleDetailClick} />;
}
