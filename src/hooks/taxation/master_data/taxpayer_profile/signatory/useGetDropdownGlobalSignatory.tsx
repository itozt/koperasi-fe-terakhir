import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseApiResponse, GlobalSignatoryDropdownRow } from './types';

export const useGetDropdownGlobalSignatory = () => {
  return useQuery({
    queryKey: ['dropdownGlobalSignatory'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceGeneralSystem.get<
        BaseApiResponse<GlobalSignatoryDropdownRow[]>
      >('/signatory/dropdown');
      return (data?.data || []) as GlobalSignatoryDropdownRow[];
    },
  });
};
