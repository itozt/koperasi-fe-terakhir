import { useQuery } from '@tanstack/react-query';

import { TaxOfficeDropdownResponse } from '@/hooks/taxation/master_data/tax_references/tax_office/types';

import AxiosService from '@/services/axiosService';

export function useGetDropdownTaxOffice() {
  return useQuery<TaxOfficeDropdownResponse>({
    queryKey: ['dropdownTaxOffice'],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-office/dropdown',
      );
      return data as TaxOfficeDropdownResponse;
    },
  });
}
