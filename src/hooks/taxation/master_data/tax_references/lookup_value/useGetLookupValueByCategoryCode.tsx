import { useQuery } from '@tanstack/react-query';

import type { LookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';

import AxiosService from '@/services/axiosService';

export const useGetLookupValueByCategoryCode = (
  category: string | undefined,
  code: string | undefined,
) => {
  return useQuery({
    queryKey: ['LookupValueById', code, category],
    enabled: !!code && !!category,
    queryFn: async () => {
      if (!code || !category) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `master/lookup-value/api/master/lookup-value/category/${category}/code/${code}`,
      );
      return data.data as LookupValue;
    },
  });
};
