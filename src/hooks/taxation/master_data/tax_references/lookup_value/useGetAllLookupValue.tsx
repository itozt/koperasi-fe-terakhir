import { useQuery } from '@tanstack/react-query';

import type { LookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';

import AxiosService from '@/services/axiosService';

export const useGetAllLookupValue = (params?: {
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC';
  includeDeleted?: boolean | string;
}) => {
  const queryParams = {
    ...params,
    ...(params?.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
  };

  return useQuery({
    queryKey: ['listLookupValues', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'master/lookup-value',
        { params: queryParams },
      );
      return data.data.data as LookupValue[];
    },
  });
};
