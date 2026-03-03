import { useMutation } from '@tanstack/react-query';

import type { RetryResponse } from '@/hooks/taxation/vat/output_invoice/uploadStatus/types';

import AxiosService from '@/services/axiosService';

export const useRetryUploadStatus = () => {
  return useMutation<RetryResponse, Error, string[]>({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/upload-jobs/retry',
        { ids },
      );
      return data.data as RetryResponse;
    },
  });
};

export default useRetryUploadStatus;
