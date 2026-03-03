import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export interface BluePresenceMonthlySummaryRow {
  employee_pkid: number;
  employee_name: string;
  work_hour: number;
  penalty_hour: number;
}

export const useGetPresenceBlueMonthlySummary = (
  month: number,
  year: number,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['presenceBlueMonthlySummary', month, year],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get(
        `presence_blue/summary?month=${month}&year=${year}`,
      );
      return response.data as { data: BluePresenceMonthlySummaryRow[] };
    },
    enabled: enabled && month > 0 && year > 0,
  });
};
