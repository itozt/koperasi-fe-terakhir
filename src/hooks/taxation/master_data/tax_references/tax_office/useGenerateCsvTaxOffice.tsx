import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGenerateTaxOfficeCsv = (params?: {
  includeDeleted?: boolean;
}) => {
  const queryParams = {
    ...params,
    ...(params?.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
  };

  return useQuery({
    queryKey: ['exportTaxOfficesCsv', queryParams],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceTaxation.get(
        'master/tax-office/export',
        {
          params: queryParams,
          responseType: 'blob',
        },
      );
      return response.data;
    },
    enabled: false,
  });
};
