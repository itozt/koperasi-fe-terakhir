import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGenerateCsvDepositTypeCode = (params?: {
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
    queryKey: ['exportDepositTypeCodeCsv', queryParams],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceTaxation.get(
        '/master/deposit-type-code/export',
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
