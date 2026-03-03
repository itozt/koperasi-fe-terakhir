import { useQuery } from '@tanstack/react-query';

import type { LookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';

import AxiosService from '@/services/axiosService';

export const useGetLookupValue = (id: string | undefined) => {
  return useQuery({
    queryKey: ['LookupValueById', id],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `master/lookup-value/${id}`,
      );
      return data.data as LookupValue;
    },
  });
};
