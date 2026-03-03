import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { BaseApiResponse, SignatoryDropdownRow } from './types';

export const useGetDropdownSignatory = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean;
  taxpayer_id?: string;
}) => {
  return useQuery({
    queryKey: ['dropdownSignatory', params],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get<
        BaseApiResponse<(SignatoryDropdownRow & { name?: string })[]>
      >('/master/signatory/dropdown', { params });
      return (data.data || []) as SignatoryDropdownRow[];
    },
  });
};
