import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface Update {
  data: {
    status: string;
  };
}
export const useBulkUpdateTransferMaterialStatusByPkid = () => {
  return useMutation({
    mutationKey: ['approveTransferMaterialByPkid'],
    mutationFn: async ({ data }: Update) => {
      const response = await AxiosService.AxiosServiceManufacturing.put(
        `transferProduct/status/bulk`,
        data,
      );
      return response.data;
    },
  });
};
