import { GENERAL_JOURNAL_LISTING_MOCK } from '@/lib/mock/seed-data/general-journal-listing';

interface UseGetGeneralJournalListingParams {
  startDate?: Date;
  endDate?: Date;
  journalNo?: string;
}

export const useGetGeneralJournalListing = (
  params: UseGetGeneralJournalListingParams = {},
) => {
  const { startDate, endDate, journalNo } = params;

  // Filter logic simulation
  const filteredData = GENERAL_JOURNAL_LISTING_MOCK.filter(item => {
    const itemDate = new Date(item.date);

    // 1. Transaction Type is always 'Jurnal Umum' (already filtered in mock)

    // 2. Date Range
    if (startDate && itemDate < startDate) return false;
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      if (itemDate > end) return false;
    }

    // 3. Journal No Search
    if (
      journalNo &&
      !(item.journalNo || '').toLowerCase().includes(journalNo.toLowerCase())
    ) {
      return false;
    }

    return true;
  });

  return {
    data: filteredData,
    isLoading: false,
    refetch: () => {},
  };
};
