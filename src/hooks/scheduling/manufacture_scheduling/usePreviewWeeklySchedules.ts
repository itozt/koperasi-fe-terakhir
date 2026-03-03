import { useMutation } from '@tanstack/react-query';
import { AxiosError } from 'axios';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export interface Employee {
  pkid: number;
  name: string;
  nik: string;
  position_name: string;
  department_name?: string;
  work_shift_details?: {
    shift_name: string;
    start_time: string;
    end_time: string;
  };
  availability_status: string;
}

export interface SchedulePreview {
  date: string;
  machine_pkid: number;
  machine_name: string;
  operation_name: string;
  shift_start_time: string;
  shift_end_time: string;
  required_employees: number;
  available_employees: Employee[];
}

export interface PreviewWeeklySchedulesResponse {
  schedules: SchedulePreview[];
  summary: {
    total_schedules: number;
    total_days: number;
    machines_count: number;
  };
}

export interface WeeklyScheduleRequest {
  start_date: string;
  end_date: string;
  working_days: number[];
  daily_schedules: Array<{
    job_order_detail_pkid: number;
    machine_pkid: number;
    operation_name: string;
    shift_start_time: string;
    shift_end_time: string;
    required_employees_count: number;
    required_position_pkid?: number;
    preferred_department_pkid?: number;
  }>;
}

export const usePreviewWeeklySchedules = () => {
  const { data: refreshToken } = useRefreshToken();

  return useMutation({
    mutationFn: async (
      weeklyRequest: WeeklyScheduleRequest,
    ): Promise<PreviewWeeklySchedulesResponse> => {
      let token = Cookies.get('tenant_token');

      try {
        const { data } = await AxiosService.AxiosServiceScheduling.post(
          'scheduling/weekly/preview',
          weeklyRequest,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        return data.data;
      } catch (error: unknown) {
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          await refreshToken();
          token = Cookies.get('tenant_token');

          const retryResponse = await AxiosService.AxiosServiceScheduling.post(
            'scheduling/weekly/preview',
            weeklyRequest,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );
          return retryResponse.data.data;
        }

        throw error;
      }
    },
  });
};
