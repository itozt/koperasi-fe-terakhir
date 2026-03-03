import { useQuery } from '@tanstack/react-query';

import type { TaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/types';

import AxiosService from '@/services/axiosService';

export const useGetAllTaxOffice = (params?: { includeDeleted?: boolean }) => {
  const queryParams = {
    ...params,
    ...(params?.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
  };

  return useQuery({
    queryKey: ['listTaxOffices', queryParams],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'master/tax-office',
        { params: queryParams },
      );
      return data.data.data as TaxOffice[];
    },
  });
};
