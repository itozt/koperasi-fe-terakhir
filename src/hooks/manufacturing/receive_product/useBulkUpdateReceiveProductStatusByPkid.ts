import { useMutation } from '@tanstack/react-query';

import AxiosService from '@/services/axiosService';

interface Update {
  data: {
    status: string;
  };
}
export const useBulkUpdateReceiveProductStatusByPkid = () => {
  return useMutation({
    mutationKey: ['approveReceiveProductByPkid'],
    mutationFn: async ({ data }: Update) => {
      const response = await AxiosService.AxiosServiceManufacturing.put(
        `receiveProduct/status/bulk`,
        data,
      );
      return response.data;
    },
  });
};
