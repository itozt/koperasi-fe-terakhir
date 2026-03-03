import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useUpdateUploadQueue = () => {
  return useMutation({
    mutationFn: async ({
      id,
      payload,
    }: {
      id: string;
      payload: Record<string, unknown>;
    }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.put(
        `tax/upload-queue/${id}`,
        payload,
      );
      return data.data;
    },
  });
};

export default useUpdateUploadQueue;
