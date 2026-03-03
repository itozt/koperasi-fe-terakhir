import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGenerateCsvTaxpayerBranch = (params?: {
  includeDeleted?: boolean;
}) => {
  const queryParams = {
    ...params,
    ...(params?.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
  };

  return useQuery({
    queryKey: ['exportTaxpayerBranchesCsv', queryParams],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceTaxation.get(
        '/master/taxpayer-branch/export',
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
