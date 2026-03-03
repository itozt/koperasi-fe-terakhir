import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDownloadUploadQueue = () => {
  return useMutation<Blob, Error, string>({
    mutationFn: async (id: string) => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `tax/upload-queue/${id}/download`,
        { responseType: 'blob' },
      );
      return data as Blob;
    },
  });
};

export default useDownloadUploadQueue;
