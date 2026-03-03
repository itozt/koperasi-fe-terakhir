import { useQuery } from '@tanstack/react-query';

import {
  filterUnrealizedGainLoss,
  mockUnrealizedGainLossData,
  type UnrealizedGainLossData,
} from '@/lib/mock/seed-data/unrealized-gain-loss';

interface UseGetUnrealizedGainLossParams {
  startPeriod?: Date;
  endPeriod?: Date;
  currencyCode?: string;
}

/**
 * Hook to fetch Unrealized Gain/Loss report data
 *
 * This report shows unrealized gains/losses from asset/liability
 * revaluation at month-end periods.
 */
export function useGetUnrealizedGainLoss(
  params: UseGetUnrealizedGainLossParams,
) {
  return useQuery<UnrealizedGainLossData>({
    queryKey: ['unrealized-gain-loss', params],
    queryFn: async () => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 300));

      // Apply filters
      const filteredData = filterUnrealizedGainLoss(
        mockUnrealizedGainLossData,
        {
          startPeriod: params.startPeriod,
          endPeriod: params.endPeriod,
          currencyCode: params.currencyCode,
        },
      );

      return filteredData;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
