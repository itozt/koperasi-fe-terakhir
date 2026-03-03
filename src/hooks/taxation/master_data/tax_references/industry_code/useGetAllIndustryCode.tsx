import { useQuery } from '@tanstack/react-query';

import type { IndustryCode } from '@/hooks/taxation/master_data/tax_references/industry_code/types';

import AxiosService from '@/services/axiosService';

export const useGetAllIndustryCode = (params?: {
  includeDeleted?: boolean;
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC';
}) => {
  const queryParams = {
    ...params,
    ...(params?.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
  };

  return useQuery({
    queryKey: ['listIndustryCodes', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'master/industry-code',
        { params: queryParams },
      );
      return data.data.data as IndustryCode[];
    },
  });
};
