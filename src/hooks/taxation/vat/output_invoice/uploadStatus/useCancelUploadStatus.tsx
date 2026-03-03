import { useMutation } from '@tanstack/react-query';

import type { CancelResponse } from '@/hooks/taxation/vat/output_invoice/uploadStatus/types';

import AxiosService from '@/services/axiosService';

export const useCancelUploadStatus = () => {
  return useMutation<CancelResponse, Error, string[]>({
    mutationFn: async (ids: string[]) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/upload-jobs/cancel',
        { ids },
      );
      return data.data as CancelResponse;
    },
  });
};

export default useCancelUploadStatus;
