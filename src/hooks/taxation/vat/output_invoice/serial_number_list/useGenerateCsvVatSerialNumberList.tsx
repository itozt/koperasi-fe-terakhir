import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useGenerateCsvInvoiceSerialNumberV2 = (params?: {
  includeDeleted?: boolean;
  includeRelation?: boolean | string;
  includeAudit?: boolean;
  filter?: Record<string, unknown>;
}) => {
  const queryParams: { [key: string]: string | boolean | undefined } & {
    filter?: string;
  } = {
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

  if (params?.filter) {
    queryParams.filter = JSON.stringify(params.filter);
  }

  return useQuery({
    queryKey: ['exportInvoiceSerialNumberCsvV2', queryParams],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceTaxation.get(
        '/tax/invoice-serial-number/export',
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
