import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGenerateCsvTaxAccountCode = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean | string;
  includeAudit?: boolean;
}) => {
  const queryParams = {
    ...params,
    ...(params?.includeDeleted !== undefined && {
      includeDeleted: String(params.includeDeleted),
    }),
    ...(params?.includeRelation !== undefined && {
      includeRelation: String(params.includeRelation),
    }),
    ...(params?.includeAudit !== undefined && {
      includeAudit: String(params.includeAudit),
    }),
  };

  return useQuery({
    queryKey: ['exportTaxAccountCodeCsv', queryParams],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceTaxation.get(
        '/master/tax-account-code/export',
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
