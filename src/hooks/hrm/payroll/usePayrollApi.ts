import { useMutation, useQuery } from '@tanstack/react-query';

import {
  BlueCollarCalculationResult,
  BlueCollarSummary,
  CreateSalarySlipInputDTO,
  GenerateSalarySlipBatchInputDTO,
  PayrollSummary,
  SalarySlipDetailResponse,
  WhiteCollarCalculationResult,
  WhiteCollarSummary,
} from '@/helpers/utils/hrm/payroll';
import AxiosService from '@/services/axiosService';

// Create single salary slip
export const useCreateSalarySlip = () => {
  return useMutation({
    mutationKey: ['createSalarySlip'],
    mutationFn: async (data: CreateSalarySlipInputDTO) => {
      const response = await AxiosService.AxiosServiceHRM.post(
        'salary_slip',
        data,
      );
      return response.data;
    },
  });
};

// Create batch salary slips
export const useCreateSalarySlipBatch = () => {
  return useMutation({
    mutationKey: ['createSalarySlipBatch'],
    mutationFn: async (data: GenerateSalarySlipBatchInputDTO) => {
      const response = await AxiosService.AxiosServiceHRM.post(
        'salary_slip/batch',
        data,
      );
      return response.data;
    },
  });
};

// Calculate salary slip (preview without saving)
export const useCalculateSalarySlip = () => {
  return useMutation({
    mutationKey: ['calculateSalarySlip'],
    mutationFn: async (data: CreateSalarySlipInputDTO) => {
      const response = await AxiosService.AxiosServiceHRM.post(
        'salary_slip/calculate',
        data,
      );
      return response.data as
        | WhiteCollarCalculationResult
        | BlueCollarCalculationResult;
    },
  });
};

// Get white collar salary slips
export const useGetWhiteCollarSalarySlips = (filters?: {
  department_pkid?: number;
  position_pkid?: number;
  month?: number;
  year?: number;
  status?: string;
}) => {
  return useQuery({
    queryKey: ['whiteCollarSalarySlips', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.department_pkid)
        params.append('department_pkid', filters.department_pkid.toString());
      if (filters?.position_pkid)
        params.append('position_pkid', filters.position_pkid.toString());
      if (filters?.month) params.append('month', filters.month.toString());
      if (filters?.year) params.append('year', filters.year.toString());
      if (filters?.status) params.append('payment_status', filters.status);

      const response = await AxiosService.AxiosServiceHRM.get(
        `salary_slip/white-collar${
          params.toString() ? `?${params.toString()}` : ''
        }`,
      );
      return {
        data: response.data.data as WhiteCollarSummary[],
        headers: response.headers,
      };
    },
  });
};

// Get blue collar salary slips
export const useGetBlueCollarSalarySlips = (filters?: {
  department_pkid?: number;
  position_pkid?: number;
  month?: number;
  year?: number;
  status?: string;
}) => {
  return useQuery({
    queryKey: ['blueCollarSalarySlips', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.department_pkid)
        params.append('department_pkid', filters.department_pkid.toString());
      if (filters?.position_pkid)
        params.append('position_pkid', filters.position_pkid.toString());
      if (filters?.month) params.append('month', filters.month.toString());
      if (filters?.year) params.append('year', filters.year.toString());
      if (filters?.status) params.append('payment_status', filters.status);

      const response = await AxiosService.AxiosServiceHRM.get(
        `salary_slip/blue-collar${
          params.toString() ? `?${params.toString()}` : ''
        }`,
      );
      return {
        data: response.data.data as BlueCollarSummary[],
        headers: response.headers,
      };
    },
  });
};

// Get salary slip by ID
export const useGetSalarySlipById = (id: number, enabled = true) => {
  return useQuery({
    queryKey: ['salarySlip', id],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get(
        `salary_slip/${id}`,
      );
      return response.data as SalarySlipDetailResponse;
    },
    enabled: enabled && id > 0,
  });
};

// Update salary slip
export const useUpdateSalarySlip = () => {
  return useMutation({
    mutationKey: ['updateSalarySlip'],
    mutationFn: async ({
      pkid,
      data,
    }: {
      pkid: number;
      data: CreateSalarySlipInputDTO;
    }) => {
      const response = await AxiosService.AxiosServiceHRM.put(
        `salary_slip/${pkid}`,
        data,
      );
      return response.data;
    },
  });
};

// Delete salary slip
export const useDeleteSalarySlip = () => {
  return useMutation({
    mutationKey: ['deleteSalarySlip'],
    mutationFn: async (pkid: number) => {
      const response = await AxiosService.AxiosServiceHRM.delete(
        `salary_slip/${pkid}`,
      );
      return response.data;
    },
  });
};

// Approve salary slip
export const useApproveSalarySlip = () => {
  return useMutation({
    mutationKey: ['approveSalarySlip'],
    mutationFn: async (pkid: number) => {
      const response = await AxiosService.AxiosServiceHRM.post(
        `salary_slip/${pkid}/approve`,
      );
      return response.data;
    },
  });
};

// Pay salary slip
export const usePaySalarySlip = () => {
  return useMutation({
    mutationKey: ['paySalarySlip'],
    mutationFn: async (pkid: number) => {
      const response = await AxiosService.AxiosServiceHRM.post(
        `salary_slip/${pkid}/pay`,
      );
      return response.data;
    },
  });
};

// Get employees by category for selection
export const useGetEmployeesByCategory = (category: string, enabled = true) => {
  return useQuery({
    queryKey: ['employeesByCategory', category],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get(
        `employee?category=${category}`,
      );
      return response.data.data;
    },
    enabled: enabled && !!category,
  });
};

// Get salary grades by category
export const useGetSalaryGradesByCategory = (
  category: string,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['salaryGradesByCategory', category],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get(
        `salary-grade?category=${category}`,
      );
      return response.data.data;
    },
    enabled: enabled && !!category,
  });
};

// Get presence data for white collar employees
export const useGetWhiteCollarPresence = (
  employeeId: number,
  month: number,
  year: number,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['whiteCollarPresence', employeeId, month, year],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get(
        `presence_white/${employeeId}?month=${month}&year=${year}`,
      );
      return response.data.data;
    },
    enabled: enabled && employeeId > 0,
  });
};

// Get presence data for blue collar employees
export const useGetBlueCollarPresence = (
  employeeId: number,
  month: number,
  year: number,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['blueCollarPresence', employeeId, month, year],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get(
        `presence_blue/${employeeId}?month=${month}&year=${year}`,
      );
      return response.data.data;
    },
    enabled: enabled && employeeId > 0,
  });
};

// Get payroll summary analytics
export const useGetPayrollSummary = (
  month: number,
  year: number,
  enabled = true,
) => {
  return useQuery({
    queryKey: ['payrollSummary', month, year],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceHRM.get(
        `salary_slip/summary/${year}/${month}`,
      );
      return response.data as PayrollSummary;
    },
    enabled: enabled && month > 0 && year > 0,
  });
};

// Export payroll data
export const useExportPayrollData = () => {
  return useMutation({
    mutationKey: ['exportPayrollData'],
    mutationFn: async (filters: {
      category?: string;
      month: number;
      year: number;
      format: 'excel' | 'pdf';
    }) => {
      const params = new URLSearchParams();
      if (filters.category) params.append('category', filters.category);
      params.append('month', filters.month.toString());
      params.append('year', filters.year.toString());
      params.append('format', filters.format);

      const response = await AxiosService.AxiosServiceHRM.get(
        `salary_slip/export?${params.toString()}`,
        {
          responseType: 'blob',
        },
      );
      return response.data;
    },
  });
};

// Generate default allowances for a slip
export const useGenerateSlipAllowances = () => {
  return useMutation({
    mutationKey: ['generateSlipAllowances'],
    mutationFn: async (slipPkid: number) => {
      const res = await AxiosService.AxiosServiceHRM.post(
        `salary_slip/${slipPkid}/allowances/generate`,
      );
      return res.data;
    },
  });
};

// Recalculate slip totals
export const useRecalculateSlip = () => {
  return useMutation({
    mutationKey: ['recalculateSlip'],
    mutationFn: async (slipPkid: number) => {
      const res = await AxiosService.AxiosServiceHRM.post(
        `salary_slip/${slipPkid}/recalculate`,
      );
      return res.data;
    },
  });
};

// Toggle include flag on an allowance transaction
export const useToggleAllowanceInclude = () => {
  return useMutation({
    mutationKey: ['toggleAllowanceInclude'],
    mutationFn: async ({
      pkid,
      include,
    }: {
      pkid: number;
      include: boolean;
    }) => {
      const res = await AxiosService.AxiosServiceHRM.put(
        `allowance_transaction/${pkid}`,
        { include_in_calc: include },
      );
      return res.data;
    },
  });
};
