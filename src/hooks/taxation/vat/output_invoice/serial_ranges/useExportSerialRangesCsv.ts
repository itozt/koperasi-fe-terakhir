import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useExportSerialRangesCsv = (
  params?: Record<string, string | number | boolean | undefined>,
) => {
  return useQuery({
    queryKey: ['serial-ranges', 'export', params],
    queryFn: async () => {
      const response = await AxiosService.AxiosServiceTaxation.get(
        '/tax/invoice-serial-range/export',
        {
          params,
          responseType: 'blob',
        },
      );
      return response.data as Blob;
    },
  });
};

export default useExportSerialRangesCsv;
