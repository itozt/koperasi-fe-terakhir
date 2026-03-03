import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

export const useDownloadUploadStatus = () => {
  return useMutation<Blob, Error, { id: string }>({
    mutationFn: async ({ id }: { id: string }) => {
      const { data } = await AxiosService.AxiosServiceTaxation.get(
        `tax/upload-jobs/${id}/response`,
        { responseType: 'blob' },
      );
      return data as Blob;
    },
  });
};

export default useDownloadUploadStatus;
