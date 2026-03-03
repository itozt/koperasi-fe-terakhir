import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGenerateCsvTaxObjectCode = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean | string | string[];
  includeAudit?: boolean;
}) => {
  const queryParams = {
    ...params,
    ...(params?.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
    ...(params?.includeRelation !== undefined && {
      includeRelation: Array.isArray(params.includeRelation)
        ? params.includeRelation.join(',')
        : String(params.includeRelation),
    }),
    ...(params?.includeAudit !== undefined && {
      includeAudit: String(params.includeAudit),
    }),
  };

  return useQuery({
    queryKey: ['exportTaxObjectCodeCsv', queryParams],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-object-code/export',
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
