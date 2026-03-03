/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import Swal from 'sweetalert2';

import { getTenantToken } from '@/lib/auth-utils';
import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import AxiosService from '@/services/axiosService';

export interface DailyScheduleTemplate {
  job_order_detail_pkid: number;
  machine_pkid: number;
  operation_name: string;
  shift_start_time: string; // Format: "HH:MM"
  shift_end_time: string; // Format: "HH:MM"
  required_employees_count: number;
  required_position_pkid?: number;
  preferred_department_pkid?: number;
}

export interface WeeklyScheduleRequest {
  start_date: string; // ISO date string
  end_date: string; // ISO date string
  working_days: number[]; // 0=Sunday, 1=Monday, ..., 6=Saturday
  daily_schedules: DailyScheduleTemplate[];
  employee_assignments?: Array<{
    date: string;
    machine_pkid: number;
    employee_pkids: number[];
  }>;
}

export interface WeeklyScheduleResult {
  success: boolean;
  created_schedules: Array<{
    schedule_pkid: number;
    machine_available: boolean;
    assigned_employees: any[];
    conflicts: string[];
    recommendations: string[];
  }>;
  failed_schedules: Array<{
    date: string;
    machine_pkid: number;
    operation_name: string;
    reason: string;
  }>;
  summary: {
    total_requested: number;
    total_created: number;
    total_failed: number;
    total_employees_assigned: number;
  };
}

export const useGenerateWeeklySchedules = () => {
  const queryClient = useQueryClient();
  const { data: refreshToken } = useRefreshToken();

  return useMutation({
    mutationFn: async (
      weeklyRequest: WeeklyScheduleRequest,
    ): Promise<WeeklyScheduleResult> => {
      let token = getTenantToken();

      try {
        const { data } = await AxiosService.AxiosServiceScheduling.post(
          'scheduling/weekly',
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
          token = getTenantToken();

          const retryResponse = await AxiosService.AxiosServiceScheduling.post(
            'scheduling/weekly',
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
    onSuccess: result => {
      // Invalidate schedule list to refresh calendar
      queryClient.invalidateQueries({ queryKey: ['listSchedule'] });

      // Show success message with details
      const { summary, failed_schedules } = result;

      let message = `Successfully created ${summary.total_created} schedules`;
      if (summary.total_employees_assigned > 0) {
        message += ` with ${summary.total_employees_assigned} employees assigned.`;
      }

      if (failed_schedules.length > 0) {
        message += `\n\n⚠️ ${failed_schedules.length} schedules failed:`;
        failed_schedules.slice(0, 3).forEach(failure => {
          message += `\n- ${failure.date} (${failure.operation_name}): ${failure.reason}`;
        });
        if (failed_schedules.length > 3) {
          message += `\n... and ${failed_schedules.length - 3} more`;
        }
      }

      Swal.fire({
        title: 'Weekly Schedules Generated!',
        text: message,
        icon: summary.total_failed > 0 ? 'warning' : 'success',
        confirmButtonText: 'OK',
      });
    },
    onError: (error: any) => {
      const errorMessage =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to generate weekly schedules';

      Swal.fire({
        title: 'Generation Failed',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK',
      });
    },
  });
};
