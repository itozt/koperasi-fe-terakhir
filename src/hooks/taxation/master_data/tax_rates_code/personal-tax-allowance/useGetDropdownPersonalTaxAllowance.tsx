import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { PersonalTaxAllowanceDropdownResponse } from './types';

export const useGetDropdownPersonalTaxAllowance = (params?: {
  includeDeleted?: boolean;
  marital_status_id?: string;
  dependents_count?: number;
  effective_date?: string | Date;
}) => {
  return useQuery({
    queryKey: ['dropdownPersonalTaxAllowance', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/personal-tax-allowance/dropdown',
        { params },
      );
      return data as PersonalTaxAllowanceDropdownResponse;
    },
  });
};
