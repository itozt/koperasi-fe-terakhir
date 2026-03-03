import { useQuery } from '@tanstack/react-query';

import { IndustryCodeDropdownResponse } from '@/hooks/taxation/master_data/tax_references/industry_code/types';

import AxiosService from '@/services/axiosService';

export function useGetDropdownIndustryCode() {
  return useQuery<IndustryCodeDropdownResponse>({
    queryKey: ['dropdownIndustryCode'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/industry-code/dropdown',
      );
      return data as IndustryCodeDropdownResponse;
    },
  });
}
