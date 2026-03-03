import { useMutation } from '@tanstack/react-query';
import type { AxiosResponse } from 'axios';

import AxiosService from '@/services/axiosService';

export const usePreviewCombinedXml = () => {
  return useMutation({
    mutationFn: async (ids: string[]) => {
      const resp: AxiosResponse<string> =
        await AxiosService.AxiosServiceTaxation.post(
          'tax/output-tax-invoice/preview-combined',
          { ids },
          { responseType: 'text' },
        );
      return resp;
    },
  });
};

export default usePreviewCombinedXml;
