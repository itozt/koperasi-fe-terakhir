import { useQuery } from '@tanstack/react-query';

import { LookupValueDropdownResponse } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';

import AxiosService from '@/services/axiosService';

export function useGetDropdownLookupValue(category: string | undefined) {
  return useQuery<LookupValueDropdownResponse>({
    queryKey: ['dropdownLookupValue', category],
    enabled: !!category,
    queryFn: async () => {
      if (!category) throw new Error('Category is required');
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `/master/lookup-value/dropdown/${category}`,
      );
      return data as LookupValueDropdownResponse;
    },
  });
}
