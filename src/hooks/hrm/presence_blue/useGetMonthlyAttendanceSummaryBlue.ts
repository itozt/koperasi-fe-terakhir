import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface AttendanceSummaryParams {
  employeeId: number;
  month: number;
  year: number;
}

export const useGetMonthlyAttendanceSummaryBlue = ({
  employeeId,
  month,
  year,
}: AttendanceSummaryParams) => {
  return useQuery({
    queryKey: ['monthlyAttendanceSummaryBlue', employeeId, month, year],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get(
        `presence_blue/attendance-summary/${employeeId}?month=${month}&year=${year}`,
      );
      return response.data;
    },
    enabled: !!employeeId && !!month && !!year,
  });
};
