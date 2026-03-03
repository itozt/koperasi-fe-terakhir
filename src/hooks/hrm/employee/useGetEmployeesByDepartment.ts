import { useQuery } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import Cookies from 'js-cookie';

import { useRefreshToken } from '@/hooks/auth/useRefreshToken';

import { EmployeeProperty } from '@/helpers/utils/hrm/employee';
import { PositionProperty } from '@/helpers/utils/hrm/position';
import AxiosService from '@/services/axiosService';

interface PositionWithEmployees extends PositionProperty {
  employees: EmployeeProperty[];
}

interface DepartmentWithEmployeesResponse {
  pkid: number;
  code: string;
  name: string;
  positions: PositionWithEmployees[];
}

// Utility function to extract all employees from the department structure
export const extractEmployeesFromDepartment = (
  department: DepartmentWithEmployeesResponse | null,
): EmployeeProperty[] => {
  if (!department || !department.positions) return [];

  const employees: EmployeeProperty[] = [];
  department.positions.forEach(position => {
    if (position.employees && position.employees.length > 0) {
      employees.push(...position.employees);
    }
  });

  return employees;
};

export const useGetEmployeesByDepartment = (departmentPkid: number | null) => {
  const { data: refreshToken } = useRefreshToken();
  return useQuery<{
    data: DepartmentWithEmployeesResponse | null;
    employees: EmployeeProperty[];
  }>({
    queryKey: ['employeesByDepartment', departmentPkid],
    queryFn: async () => {
      if (!departmentPkid) return { data: null, employees: [] };

      let token = Cookies.get('tenant_token');

      try {
        const { data } = await AxiosService.AxiosServiceHRM.get(
          `department/${departmentPkid}/employeelist`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        // Extract employees from the nested structure
        const employees = extractEmployeesFromDepartment(data.data);

        return {
          data: data.data as DepartmentWithEmployeesResponse,
          employees: employees,
        };
      } catch (error: unknown) {
        // If 401 Unauthorized, try refreshing the token and retry the request
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          await refreshToken();
          token = Cookies.get('tenant_token');

          const retryResponse = await AxiosService.AxiosServiceHRM.get(
            `department/${departmentPkid}/employeelist`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          // Extract employees from the nested structure
          const employees = extractEmployeesFromDepartment(
            retryResponse.data.data,
          );

          return {
            data: retryResponse.data.data as DepartmentWithEmployeesResponse,
            employees: employees,
          };
        }

        throw new Error('Error fetching Employees by Department');
      }
    },
    enabled: !!departmentPkid,
  });
};
