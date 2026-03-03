import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import { ScheduleProperty } from '@/helpers/utils/scheduling/schedule';
import AxiosService from '@/services/axiosService';

export const useGetAllSchedule = () => {
  const { data: refreshToken } = useRefreshToken();

  return useQuery({
    queryKey: ['listSchedule'],
    queryFn: async () => {
      let token = getTenantToken();

      try {
        const { data } = await AxiosService.AxiosServiceScheduling.get(
          'scheduling',
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        // Map backend data to calendar-compatible format
        const mappedData = data.data.map((item: ScheduleProperty) => {
          return {
            ...item,
            start: item.start_date,
            end: item.end_date,
            id: item.pkid || item.job_order_detail_pkid,
            title: item.operation_name || 'Untitled Schedule',
            className: item.color
              ? `bg-${item.color.toLowerCase()}`
              : 'bg-primary',
            color: item.color || '#1f2937',
            description: `Job Order: ${item.job_order_detail_pkid}, Machine: ${
              item.machine_pkid || 'N/A'
            }`,
          };
        });

        return mappedData;
      } catch (error: unknown) {
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          await refreshToken();
          token = getTenantToken();

          const retryResponse = await AxiosService.AxiosServiceScheduling.get(
            'scheduling',
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          // Map backend data to calendar-compatible format
          const mappedData = retryResponse.data.data.map(
            (item: ScheduleProperty) => {
              return {
                ...item,
                start: item.start_date,
                end: item.end_date,
                id: item.pkid || item.job_order_detail_pkid,
                title: item.operation_name || 'Untitled Schedule',
                className: item.color
                  ? `bg-${item.color.toLowerCase()}`
                  : 'bg-primary',
                color: item.color || '#1f2937',
                description: `Job Order: ${
                  item.job_order_detail_pkid
                }, Machine: ${item.machine_pkid || 'N/A'}`,
              };
            },
          );

          return mappedData;
        }

        throw new Error('Error fetching schedules');
      }
    },
  });
};
