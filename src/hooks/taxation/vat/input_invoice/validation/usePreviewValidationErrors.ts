import { useQuery } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

import type { PreviewErrorsResponse } from './types';

export const usePreviewValidationErrors = (ids?: string[] | undefined) => {
  const params = ids ? { ids } : undefined;
  return useQuery({
    queryKey: ['input-invoices', 'validation-preview', ids || null],
    queryFn: async () => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        'tax/input-tax-invoice/errors',
        { params },
      );
      return data.data as PreviewErrorsResponse;
    },
    enabled: true,
  });
};

export default usePreviewValidationErrors;
