import { useQuery } from '@tanstack/react-query';

import type { IndustryCode } from '@/hooks/taxation/master_data/tax_references/industry_code/types';

import AxiosService from '@/services/axiosService';

export const useGetIndustryCodeByCode = (code: string | undefined) => {
  return useQuery({
    queryKey: ['IndustryCodeByCode', code],
    enabled: !!code,
    queryFn: async () => {
      if (!code) return null;
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `master/industry-code/${code}`,
      );
      return data.data as IndustryCode;
    },
  });
};
