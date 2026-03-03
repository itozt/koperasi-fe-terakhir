import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useSoftDeleteUploadStatus = () => {
  return useMutation<unknown, Error, string>({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.delete(
        `tax/upload-queue/soft/${id}`,
      );
      return data.data as unknown;
    },
  });
};

export default useSoftDeleteUploadStatus;
