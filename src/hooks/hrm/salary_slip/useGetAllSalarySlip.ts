import { useQuery } from '@tanstack/react-query';

import {
  useGetAllEmployeeBlue,
  useGetAllEmployeeWhite,
} from '@/hooks/hrm/employee/useGetAllEmployee';

import { SalarySlipProperty } from '@/helpers/utils/hrm/salary_slip';
import AxiosService from '@/services/axiosService';

interface Employee {
  pkid: number | string;
  fullname: string;
}

type SalarySlipWithEmployee = SalarySlipProperty & {
  fullname: string;
  employee_category: 'WHITE_COLLAR' | 'BLUE_COLLAR';
};

// Updated to use new unified API endpoints with optional filters
const fetchAllSalarySlipsWhite = async (filters?: {
  year?: number;
  month?: number;
  payment_status?: string;
}): Promise<SalarySlipProperty[]> => {
  const params = new URLSearchParams();
  if (filters?.year) params.append('year', String(filters.year));
  if (filters?.month) params.append('month', String(filters.month));
  if (filters?.payment_status)
    params.append('payment_status', filters.payment_status);
  const url = `salary_slip/white-collar${
    params.toString() ? `?${params.toString()}` : ''
  }`;
  const { data } = await AxiosService.AxiosServiceHRM.get(url);
  return data.data;
};

const fetchAllSalarySlipsBlue = async (filters?: {
  year?: number;
  month?: number;
  payment_status?: string;
}): Promise<SalarySlipProperty[]> => {
  const params = new URLSearchParams();
  if (filters?.year) params.append('year', String(filters.year));
  if (filters?.month) params.append('month', String(filters.month));
  if (filters?.payment_status)
    params.append('payment_status', filters.payment_status);
  const url = `salary_slip/blue-collar${
    params.toString() ? `?${params.toString()}` : ''
  }`;
  const { data } = await AxiosService.AxiosServiceHRM.get(url);
  return data.data;
};

export const useGetAllEmployeeSalarySlipsWhite = (filters?: {
  year?: number;
  month?: number;
  payment_status?: string;
}) => {
  const {
    data: employees,
    isLoading: isLoadingEmployees,
    error: employeeError,
  } = useGetAllEmployeeWhite();
  const {
    data: salarySlips,
    isLoading: isLoadingSalarySlips,
    error: salarySlipError,
  } = useQuery<SalarySlipProperty[]>({
    queryKey: ['salarySlipsWhite', filters],
    queryFn: () => fetchAllSalarySlipsWhite(filters),
  });

  const combinedData: SalarySlipWithEmployee[] = [];

  if (employees && Array.isArray(salarySlips)) {
    salarySlips.forEach((salarySlip: SalarySlipProperty) => {
      const employee = employees.data.find(
        (e: Employee) => e.pkid === salarySlip.employee_pkid,
      );
      if (employee) {
        combinedData.push({
          ...salarySlip,
          fullname: employee.fullname,
          employee_category: 'WHITE_COLLAR',
        });
      }
    });
  }

  const isLoading = isLoadingEmployees || isLoadingSalarySlips;
  const error = employeeError || salarySlipError;

  return {
    data: combinedData,
    isLoading,
    error,
  };
};

export const useGetAllEmployeeSalarySlipsBlue = (filters?: {
  year?: number;
  month?: number;
  payment_status?: string;
}) => {
  const {
    data: employees,
    isLoading: isLoadingEmployees,
    error: employeeError,
  } = useGetAllEmployeeBlue();
  const {
    data: salarySlips,
    isLoading: isLoadingSalarySlips,
    error: salarySlipError,
  } = useQuery<SalarySlipProperty[]>({
    queryKey: ['salarySlipsBlue', filters],
    queryFn: () => fetchAllSalarySlipsBlue(filters),
  });

  const combinedData: SalarySlipWithEmployee[] = [];

  if (employees && Array.isArray(salarySlips)) {
    salarySlips.forEach((salarySlip: SalarySlipProperty) => {
      const employee = employees.data.find(
        (e: Employee) => e.pkid === salarySlip.employee_pkid,
      );
      if (employee) {
        combinedData.push({
          ...salarySlip,
          fullname: employee.fullname,
          employee_category: 'BLUE_COLLAR',
        });
      }
    });
  }

  const isLoading = isLoadingEmployees || isLoadingSalarySlips;
  const error = employeeError || salarySlipError;

  return {
    data: combinedData,
    isLoading,
    error,
  };
};
