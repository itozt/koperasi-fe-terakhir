import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface AttendanceSummaryParams {
  employeeId: number;
  month: number;
  year: number;
}

export const useGetMonthlyAttendanceSummary = ({
  employeeId,
  month,
  year,
}: AttendanceSummaryParams) => {
  return useQuery({
    queryKey: ['monthlyAttendanceSummary', employeeId, month, year],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get(
        `presence_white/attendance-summary/${employeeId}?month=${month}&year=${year}`,
      );
      return response.data;
    },
    enabled: !!employeeId && employeeId > 0 && !!month && !!year,
    staleTime: 0, // Always refetch when parameters change
    refetchOnMount: true,
  });
};
