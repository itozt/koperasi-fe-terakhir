import { useQuery } from '@tanstack/react-query';

import type { TaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/types';

import AxiosService from '@/services/axiosService';

export const useGetTaxOfficeByCode = (code: string | undefined) => {
  return useQuery({
    queryKey: ['TaxOfficeByCode', code],
    enabled: !!code,
    queryFn: async () => {
      if (!code) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `master/tax-office/${code}`,
      );
      return data.data as TaxOffice;
    },
  });
};
