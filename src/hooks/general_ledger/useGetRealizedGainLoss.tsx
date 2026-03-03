import { useQuery } from '@tanstack/react-query';

import {
  filterRealizedGainLoss,
  mockRealizedGainLossData,
  type RealizedGainLossData,
} from '@/lib/mock/seed-data/realized-gain-loss';

interface UseGetRealizedGainLossParams {
  startDate?: Date;
  endDate?: Date;
  currencyCode?: string;
}

/**
 * Hook to fetch Realized Gain/Loss report data
 *
 * This report shows currency exchange gains/losses realized when
 * payments are made at different rates than when invoices were booked.
 */
export function useGetRealizedGainLoss(params: UseGetRealizedGainLossParams) {
  return useQuery<RealizedGainLossData>({
    queryKey: ['realized-gain-loss', params],
    queryFn: async () => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));

      // Apply filters
      const filteredData = filterRealizedGainLoss(mockRealizedGainLossData, {
        startDate: params.startDate,
        endDate: params.endDate,
        currencyCode: params.currencyCode,
      });

      return filteredData;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
