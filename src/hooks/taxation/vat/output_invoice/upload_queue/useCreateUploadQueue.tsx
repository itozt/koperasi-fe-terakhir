import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useCreateUploadQueue = () => {
  return useMutation<unknown, Error, Record<string, unknown>>({
    mutationFn: async (payload: Record<string, unknown>) => {
      const { data } = await AxiosService.AxiosServiceTaxation.post(
        'tax/upload-queue',
        payload,
      );
      return data.data as unknown;
    },
  });
};

export default useCreateUploadQueue;
